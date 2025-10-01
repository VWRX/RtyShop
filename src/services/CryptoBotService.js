const axios = require('axios');
const crypto = require('crypto');
const logger = require('../utils/logger');
const { formatPrice } = require('../utils/helpers');

class CryptoBotService {
  constructor() {
    this.apiUrl = 'https://pay.crypt.bot/api';
    this.token = process.env.CRYPTOBOT_TOKEN;
    this.webhookUrl = process.env.CRYPTOBOT_WEBHOOK_URL;
  }

  // Create CryptoBot invoice
  async createInvoice(orderId, amount, description = '', asset = 'USDT') {
    try {
      if (!this.token) {
        throw new Error('CryptoBot token not configured');
      }

      const payload = {
        asset: asset, // BTC, ETH, USDT, etc.
        amount: amount.toString(),
        description: description || `Order #${orderId}`,
        payload: orderId.toString(),
        expires_in: 3600, // 1 hour
        paid_btn_name: 'callback',
        paid_btn_url: this.webhookUrl,
        allow_comments: false,
        allow_anonymous: false
      };

      const response = await axios.post(`${this.apiUrl}/createInvoice`, payload, {
        headers: {
          'Crypto-Pay-API-Token': this.token,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.ok) {
        const invoice = response.data.result;
        return {
          success: true,
          invoice_id: invoice.invoice_id,
          pay_url: invoice.pay_url,
          mini_app_pay_url: invoice.mini_app_pay_url,
          web_app_pay_url: invoice.web_app_pay_url,
          amount: invoice.amount,
          asset: invoice.asset,
          expires_at: new Date(invoice.created_at + invoice.expires_in * 1000),
          description: invoice.description
        };
      } else {
        throw new Error(response.data.error?.message || 'CryptoBot API error');
      }
    } catch (error) {
      logger.error('CryptoBot createInvoice error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get available currencies from CryptoBot
  async getCurrencies() {
    try {
      if (!this.token) {
        return ['BTC', 'ETH', 'USDT', 'TON', 'BNB'];
      }

      const response = await axios.get(`${this.apiUrl}/getCurrencies`, {
        headers: {
          'Crypto-Pay-API-Token': this.token
        }
      });

      if (response.data.ok) {
        return response.data.result.map(currency => currency.code);
      } else {
        // Fallback to common currencies
        return ['BTC', 'ETH', 'USDT', 'TON', 'BNB'];
      }
    } catch (error) {
      logger.error('CryptoBot getCurrencies error:', error);
      return ['BTC', 'ETH', 'USDT', 'TON', 'BNB'];
    }
  }

  // Get exchange rates
  async getExchangeRates() {
    try {
      if (!this.token) {
        return {};
      }

      const response = await axios.get(`${this.apiUrl}/getExchangeRates`, {
        headers: {
          'Crypto-Pay-API-Token': this.token
        }
      });

      if (response.data.ok) {
        const rates = {};
        response.data.result.forEach(rate => {
          rates[rate.source] = rates[rate.source] || {};
          rates[rate.source][rate.target] = parseFloat(rate.rate);
        });
        return rates;
      } else {
        return {};
      }
    } catch (error) {
      logger.error('CryptoBot getExchangeRates error:', error);
      return {};
    }
  }

  // Convert USD to crypto amount
  async convertUSDToCrypto(usdAmount, asset = 'USDT') {
    try {
      if (asset === 'USDT') {
        return parseFloat(usdAmount).toFixed(2);
      }

      const rates = await this.getExchangeRates();
      
      // Try to get USD to crypto rate
      if (rates.USD && rates.USD[asset]) {
        const cryptoAmount = parseFloat(usdAmount) / rates.USD[asset];
        return cryptoAmount.toFixed(8);
      }

      // Fallback rates (approximate)
      const fallbackRates = {
        'BTC': 43000,
        'ETH': 2600,
        'USDT': 1,
        'TON': 2.5,
        'BNB': 300
      };

      if (fallbackRates[asset]) {
        const cryptoAmount = parseFloat(usdAmount) / fallbackRates[asset];
        return asset === 'USDT' ? cryptoAmount.toFixed(2) : cryptoAmount.toFixed(8);
      }

      return usdAmount;
    } catch (error) {
      logger.error('CryptoBot convertUSDToCrypto error:', error);
      return usdAmount;
    }
  }

  // Check invoice status
  async getInvoice(invoiceId) {
    try {
      if (!this.token) {
        throw new Error('CryptoBot token not configured');
      }

      const response = await axios.get(`${this.apiUrl}/getInvoice?invoice_id=${invoiceId}`, {
        headers: {
          'Crypto-Pay-API-Token': this.token
        }
      });

      if (response.data.ok) {
        return {
          success: true,
          invoice: response.data.result
        };
      } else {
        throw new Error(response.data.error?.message || 'Invoice not found');
      }
    } catch (error) {
      logger.error('CryptoBot getInvoice error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Verify webhook signature
  verifyWebhook(body, signature) {
    try {
      if (!this.token) {
        return false;
      }

      const hash = crypto
        .createHmac('sha256', crypto.createHash('sha256').update(this.token).digest())
        .update(body)
        .digest('hex');

      return hash === signature;
    } catch (error) {
      logger.error('CryptoBot verifyWebhook error:', error);
      return false;
    }
  }

  // Handle CryptoBot payment for orders
  async handleCryptoBotPayment(ctx, orderId, asset = 'USDT') {
    try {
      const OrderController = require('../controllers/OrderController');
      const order = await OrderController.getOrderById(orderId);
      
      if (!order) {
        throw new Error('Order not found');
      }

      const cryptoAmount = await this.convertUSDToCrypto(order.total_amount, asset);
      const description = `Shop Order #${order.order_number}`;

      const invoice = await this.createInvoice(orderId, cryptoAmount, description, asset);

      if (invoice.success) {
        const message = `🤖 **CryptoBot Payment**

💰 **Amount:** ${formatPrice(order.total_amount)} USD
🪙 **Pay:** ${invoice.amount} ${invoice.asset}
⏰ **Expires:** ${invoice.expires_at.toLocaleString('ru-RU')}

🔒 **Secure payment via CryptoBot**
• Instant confirmation
• Multiple cryptocurrencies
• Safe and reliable

👆 **Click button below to pay:**`;

        const keyboard = {
          inline_keyboard: [
            [{ text: `💳 Pay ${invoice.amount} ${invoice.asset}`, url: invoice.pay_url }],
            [{ text: '🔄 Check Payment Status', callback_data: `check_cryptobot_${invoice.invoice_id}` }],
            [{ text: '🔙 Back to Cart', callback_data: 'cart' }]
          ]
        };

        await ctx.editMessageText(message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });

        return {
          success: true,
          invoice_id: invoice.invoice_id,
          pay_url: invoice.pay_url
        };
      } else {
        throw new Error(invoice.error);
      }
    } catch (error) {
      logger.error('CryptoBot handleCryptoBotPayment error:', error);
      await ctx.editMessageText(`❌ **Payment Error**

${error.message}

Please try again or contact support.`, {
        reply_markup: {
          inline_keyboard: [
            [{ text: '🔙 Back to Cart', callback_data: 'cart' }]
          ]
        }
      });
      return { success: false, error: error.message };
    }
  }

  // Handle CryptoBot deposit
  async handleCryptoBotDeposit(ctx, amount, asset = 'USDT') {
    try {
      const user = ctx.session.user;
      const cryptoAmount = await this.convertUSDToCrypto(amount, asset);
      const description = `Balance Top-up - User ${user.telegram_id}`;

      const invoice = await this.createInvoice(`deposit_${user.id}_${Date.now()}`, cryptoAmount, description, asset);

      if (invoice.success) {
        const message = `🤖 **CryptoBot Deposit**

💰 **Amount:** ${formatPrice(amount)} USD
🪙 **Pay:** ${invoice.amount} ${invoice.asset}
⏰ **Expires:** ${invoice.expires_at.toLocaleString('ru-RU')}

✅ **Funds will be added to your balance after payment confirmation**

👆 **Click button below to pay:**`;

        const keyboard = {
          inline_keyboard: [
            [{ text: `💳 Pay ${invoice.amount} ${invoice.asset}`, url: invoice.pay_url }],
            [{ text: '🔄 Check Payment Status', callback_data: `check_deposit_${invoice.invoice_id}` }],
            [{ text: '🔙 Back to Balance', callback_data: 'balance' }]
          ]
        };

        await ctx.editMessageText(message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });

        return {
          success: true,
          invoice_id: invoice.invoice_id,
          pay_url: invoice.pay_url
        };
      } else {
        throw new Error(invoice.error);
      }
    } catch (error) {
      logger.error('CryptoBot handleCryptoBotDeposit error:', error);
      await ctx.editMessageText(`❌ **Deposit Error**

${error.message}

Please try again or contact support.`, {
        reply_markup: {
          inline_keyboard: [
            [{ text: '🔙 Back to Balance', callback_data: 'balance' }]
          ]
        }
      });
      return { success: false, error: error.message };
    }
  }
}

module.exports = new CryptoBotService();