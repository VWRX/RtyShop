const { Transaction, Order } = require('../models');
const { generatePaymentAddress, calculateCryptoAmount, validateTransaction, generateQRCode } = require('../utils/helpers');
const OrderController = require('./OrderController');
const UserController = require('./UserController');
const logger = require('../utils/logger');
const axios = require('axios');

class PaymentController {
  // Get crypto prices (placeholder - use real API in production)
  static async getCryptoPrices() {
    try {
      // In production, use CoinMarketCap or similar API
      // This is a placeholder with sample prices
      return {
        BTC: 45000,
        ETH: 3000,
        USDT: 1.00
      };
    } catch (error) {
      logger.error('Error getting crypto prices:', error);
      // Fallback prices
      return {
        BTC: 45000,
        ETH: 3000,
        USDT: 1.00
      };
    }
  }

  // Create payment for order
  static async createPayment(orderId, paymentMethod) {
    try {
      const order = await OrderController.getOrderById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.status !== 'pending') {
        throw new Error('Order is not in pending status');
      }

      let paymentData = {};

      if (paymentMethod === 'balance') {
        return await this.processBalancePayment(order);
      }

      // Handle crypto payments
      const cryptoSymbol = this.getCryptoSymbol(paymentMethod);
      const prices = await this.getCryptoPrices();
      const cryptoAmount = parseFloat(order.total_amount) / prices[cryptoSymbol];

      paymentData = {
        payment_method: paymentMethod,
        payment_address: generatePaymentAddress(paymentMethod),
        payment_amount: cryptoAmount.toFixed(8),
        expires_at: new Date(Date.now() + (parseInt(process.env.PAYMENT_TIMEOUT) || 3600) * 1000)
      };

      // Update order with payment data
      await OrderController.processPayment(orderId, paymentMethod, paymentData);

      // Generate QR code for payment
      const qrData = await this.generatePaymentQR(paymentMethod, paymentData.payment_address, cryptoAmount);

      logger.logPayment(order.user_id, orderId, cryptoAmount, cryptoSymbol, 'created');

      return {
        ...paymentData,
        qr_code: qrData,
        currency: cryptoSymbol,
        usd_amount: order.total_amount,
        exchange_rate: prices[cryptoSymbol]
      };
    } catch (error) {
      logger.error('Error in createPayment:', error);
      throw error;
    }
  }

  // Process balance payment
  static async processBalancePayment(order) {
    try {
      const user = await order.user;
      
      if (parseFloat(user.balance) < parseFloat(order.total_amount)) {
        throw new Error('Insufficient balance');
      }

      // Deduct from balance
      await UserController.updateBalance(
        order.user_id, 
        -parseFloat(order.total_amount), 
        'purchase'
      );

      // Confirm payment immediately
      await OrderController.confirmPayment(order.id);

      logger.logPayment(order.user_id, order.id, order.total_amount, 'USD', 'balance_paid');

      return {
        success: true,
        payment_method: 'balance',
        amount: order.total_amount,
        currency: 'USD'
      };
    } catch (error) {
      logger.error('Error in processBalancePayment:', error);
      throw error;
    }
  }

  // Check crypto payment status
  static async checkPaymentStatus(orderId) {
    try {
      const order = await OrderController.getOrderById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.payment_status === 'confirmed') {
        return {
          status: 'confirmed',
          order: order
        };
      }

      if (order.payment_method === 'balance') {
        return {
          status: 'confirmed',
          order: order
        };
      }

      // Check if payment has expired
      if (new Date() > new Date(order.expires_at)) {
        await order.update({ payment_status: 'expired' });
        return {
          status: 'expired',
          order: order
        };
      }

      // For crypto payments, check blockchain (placeholder)
      if (order.payment_address && order.payment_amount) {
        const isConfirmed = await this.checkBlockchainTransaction(
          order.payment_method,
          order.payment_address,
          order.payment_amount
        );

        if (isConfirmed) {
          await OrderController.confirmPayment(order.id, 'auto_confirmed');
          return {
            status: 'confirmed',
            order: order
          };
        }
      }

      return {
        status: 'pending',
        order: order
      };
    } catch (error) {
      logger.error('Error in checkPaymentStatus:', error);
      throw error;
    }
  }

  // Check blockchain transaction (placeholder)
  static async checkBlockchainTransaction(currency, address, expectedAmount) {
    try {
      // This is a placeholder - in production, use blockchain APIs
      // For Bitcoin: BlockCypher, Blockchain.info
      // For Ethereum: Etherscan, Infura
      // For USDT: Tron API

      // Simulate random confirmation for demo
      return Math.random() > 0.7; // 30% chance of confirmation
    } catch (error) {
      logger.error('Error checking blockchain transaction:', error);
      return false;
    }
  }

  // Generate payment QR code
  static async generatePaymentQR(paymentMethod, address, amount) {
    try {
      let qrData = '';

      switch (paymentMethod) {
        case 'bitcoin':
          qrData = `bitcoin:${address}?amount=${amount}`;
          break;
        case 'ethereum':
          qrData = `ethereum:${address}?value=${amount}e18`;
          break;
        case 'usdt':
          qrData = `tron:${address}?amount=${amount}`;
          break;
        default:
          qrData = address;
      }

      return await generateQRCode(qrData);
    } catch (error) {
      logger.error('Error generating payment QR:', error);
      return null;
    }
  }

  // Get crypto symbol from payment method
  static getCryptoSymbol(paymentMethod) {
    const symbols = {
      bitcoin: 'BTC',
      ethereum: 'ETH',
      usdt: 'USDT'
    };
    return symbols[paymentMethod] || 'BTC';
  }

  // Create deposit transaction
  static async createDeposit(userId, amount, paymentMethod) {
    try {
      const user = await require('../models').User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      if (amount < parseFloat(process.env.MIN_DEPOSIT || 5)) {
        throw new Error(`Minimum deposit amount is $${process.env.MIN_DEPOSIT || 5}`);
      }

      if (amount > parseFloat(process.env.MAX_DEPOSIT || 10000)) {
        throw new Error(`Maximum deposit amount is $${process.env.MAX_DEPOSIT || 10000}`);
      }

      const cryptoSymbol = this.getCryptoSymbol(paymentMethod);
      const prices = await this.getCryptoPrices();
      const cryptoAmount = amount / prices[cryptoSymbol];

      const transaction = await Transaction.create({
        user_id: userId,
        type: 'deposit',
        amount: amount,
        currency: 'USD',
        status: 'pending',
        payment_method: paymentMethod,
        payment_address: generatePaymentAddress(paymentMethod),
        description: `Deposit via ${cryptoSymbol}`,
        metadata: {
          crypto_amount: cryptoAmount.toFixed(8),
          crypto_currency: cryptoSymbol,
          exchange_rate: prices[cryptoSymbol]
        }
      });

      const qrData = await this.generatePaymentQR(paymentMethod, transaction.payment_address, cryptoAmount);

      logger.logTransaction(userId, 'deposit_created', amount, {
        payment_method: paymentMethod,
        crypto_amount: cryptoAmount
      });

      return {
        transaction,
        payment_address: transaction.payment_address,
        crypto_amount: cryptoAmount.toFixed(8),
        crypto_currency: cryptoSymbol,
        qr_code: qrData,
        expires_at: new Date(Date.now() + 3600000) // 1 hour
      };
    } catch (error) {
      logger.error('Error in createDeposit:', error);
      throw error;
    }
  }

  // Confirm deposit
  static async confirmDeposit(transactionId, txHash = null) {
    try {
      const transaction = await Transaction.findByPk(transactionId);
      if (!transaction) {
        throw new Error('Transaction not found');
      }

      if (transaction.status !== 'pending' || transaction.type !== 'deposit') {
        throw new Error('Invalid transaction status or type');
      }

      // Update transaction
      await transaction.update({
        status: 'completed',
        transaction_hash: txHash,
        processed_at: new Date()
      });

      // Add to user balance
      await UserController.updateBalance(
        transaction.user_id,
        parseFloat(transaction.amount),
        'deposit'
      );

      logger.logTransaction(transaction.user_id, 'deposit_confirmed', transaction.amount);

      return transaction;
    } catch (error) {
      logger.error('Error in confirmDeposit:', error);
      throw error;
    }
  }

  // Get payment history
  static async getPaymentHistory(userId, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;

      return await Transaction.findAndCountAll({
        where: { user_id: userId },
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: Order,
            as: 'order',
            attributes: ['id', 'order_number', 'status'],
            required: false
          }
        ]
      });
    } catch (error) {
      logger.error('Error in getPaymentHistory:', error);
      throw error;
    }
  }

  // Retry failed payment
  static async retryPayment(orderId) {
    try {
      const order = await OrderController.getOrderById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.payment_status !== 'failed' && order.payment_status !== 'expired') {
        throw new Error('Payment is not in failed or expired status');
      }

      // Reset payment status and extend expiry
      await order.update({
        payment_status: 'pending',
        expires_at: new Date(Date.now() + (parseInt(process.env.PAYMENT_TIMEOUT) || 3600) * 1000)
      });

      logger.logPayment(order.user_id, orderId, order.total_amount, order.currency, 'retry');

      return order;
    } catch (error) {
      logger.error('Error in retryPayment:', error);
      throw error;
    }
  }
}

module.exports = PaymentController;