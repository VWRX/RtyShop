const UserController = require('../controllers/UserController');
const PaymentController = require('../controllers/PaymentController');
const { formatPrice, formatDate } = require('../utils/helpers');
const Keyboards = require('../keyboards/keyboards');
const logger = require('../utils/logger');

class BalanceService {
  // Handle balance menu
  static async handleBalanceMenu(ctx) {
    try {
      const user = ctx.session.user;
      const stats = await UserController.getUserStats(user.id);

      const balanceMessage = `
💰 Your Balance Information

💵 Current Balance: ${formatPrice(stats.balance)}
📊 Total Spent: ${formatPrice(stats.totalSpent)}
💎 Total Earned: ${formatPrice(stats.totalEarned)}
👥 Referrals: ${stats.referralCount}
🎁 Referral Earnings: ${formatPrice(stats.referralEarnings)}
📅 Member Since: ${formatDate(stats.memberSince, 'MMMM Do, YYYY')}

Choose an action:
      `;

      if (ctx.callbackQuery) {
        await ctx.editMessageText(balanceMessage, Keyboards.balanceMenu());
      } else {
        await ctx.reply(balanceMessage, Keyboards.balanceMenu());
      }
    } catch (error) {
      logger.error('Error in handleBalanceMenu:', error);
      await ctx.reply('❌ Failed to load balance information.');
    }
  }

  // Handle deposit
  static async handleDeposit(ctx) {
    try {
      const depositMessage = `
💳 Make a Deposit

Choose your payment method:

💰 Minimum: $${process.env.MIN_DEPOSIT || 5}
💰 Maximum: $${process.env.MAX_DEPOSIT || 10000}

Select a cryptocurrency to continue:
      `;

      await ctx.editMessageText(depositMessage, Keyboards.depositMethods());
    } catch (error) {
      logger.error('Error in handleDeposit:', error);
      await ctx.reply('❌ Failed to load deposit options.');
    }
  }

  // Handle deposit method selection
  static async handleDepositMethod(ctx, method) {
    try {
      ctx.session.awaitingInput = {
        type: 'deposit_amount',
        method: method
      };

      const methodNames = {
        bitcoin: 'Bitcoin (BTC)',
        ethereum: 'Ethereum (ETH)',
        usdt: 'USDT (TRC20)'
      };

      const message = `
💳 ${methodNames[method]} Deposit

Please enter the amount you want to deposit in USD:

💰 Minimum: $${process.env.MIN_DEPOSIT || 5}
💰 Maximum: $${process.env.MAX_DEPOSIT || 10000}

Example: 50
      `;

      await ctx.editMessageText(message, Keyboards.backButton('deposit'));
    } catch (error) {
      logger.error('Error in handleDepositMethod:', error);
      await ctx.reply('❌ Failed to process deposit method.');
    }
  }

  // Process deposit amount
  static async processDepositAmount(ctx, amount, method) {
    try {
      const depositAmount = parseFloat(amount);
      
      if (isNaN(depositAmount) || depositAmount <= 0) {
        await ctx.reply('❌ Please enter a valid amount.');
        return;
      }

      if (depositAmount < parseFloat(process.env.MIN_DEPOSIT || 5)) {
        await ctx.reply(`❌ Minimum deposit amount is $${process.env.MIN_DEPOSIT || 5}`);
        return;
      }

      if (depositAmount > parseFloat(process.env.MAX_DEPOSIT || 10000)) {
        await ctx.reply(`❌ Maximum deposit amount is $${process.env.MAX_DEPOSIT || 10000}`);
        return;
      }

      const user = ctx.session.user;
      const deposit = await PaymentController.createDeposit(user.id, depositAmount, method);

      const methodNames = {
        bitcoin: 'Bitcoin (BTC)',
        ethereum: 'Ethereum (ETH)',
        usdt: 'USDT (TRC20)'
      };

      const depositMessage = `
💳 ${methodNames[method]} Deposit

💰 Amount: ${formatPrice(depositAmount)}
🔗 Send exactly: ${deposit.crypto_amount} ${deposit.crypto_currency}
📍 To address: \`${deposit.payment_address}\`
⏰ Expires: ${formatDate(deposit.expires_at)}

⚠️ Important:
• Send EXACTLY the amount shown above
• Use only ${deposit.crypto_currency} network
• Payment will be confirmed automatically
• Don't send less or more than the exact amount

Status: Waiting for payment...
      `;

      ctx.session.awaitingInput = null;

      const keyboard = Keyboards.backButton('balance');
      
      if (deposit.qr_code) {
        // If QR code is available, send it as photo
        try {
          const buffer = Buffer.from(deposit.qr_code.split(',')[1], 'base64');
          await ctx.replyWithPhoto({ source: buffer }, {
            caption: depositMessage,
            parse_mode: 'Markdown',
            reply_markup: keyboard.reply_markup
          });
        } catch (qrError) {
          await ctx.reply(depositMessage, {
            parse_mode: 'Markdown',
            ...keyboard
          });
        }
      } else {
        await ctx.reply(depositMessage, {
          parse_mode: 'Markdown',
          ...keyboard
        });
      }

      logger.logTransaction(user.id, 'deposit_created', depositAmount, { method });
    } catch (error) {
      logger.error('Error in processDepositAmount:', error);
      await ctx.reply('❌ Failed to create deposit. Please try again.');
    }
  }

  // Handle transaction history
  static async handleTransactionHistory(ctx, page = 1) {
    try {
      const user = ctx.session.user;
      const limit = 10;
      const history = await PaymentController.getPaymentHistory(user.id, page, limit);

      if (history.count === 0) {
        await ctx.editMessageText(
          '📊 Transaction History\n\nNo transactions found.',
          Keyboards.backButton('balance')
        );
        return;
      }

      let message = '📊 Transaction History\n\n';
      
      history.rows.forEach((transaction, index) => {
        const typeEmojis = {
          deposit: '💳',
          withdrawal: '💸',
          purchase: '🛒',
          refund: '↩️',
          referral_bonus: '🎁',
          admin_adjustment: '⚙️'
        };

        const statusEmojis = {
          pending: '⏳',
          completed: '✅',
          failed: '❌',
          cancelled: '🚫'
        };

        message += `${typeEmojis[transaction.type]} ${transaction.type.toUpperCase()}\n`;
        message += `💰 ${formatPrice(transaction.amount)} ${transaction.currency}\n`;
        message += `${statusEmojis[transaction.status]} ${transaction.status.toUpperCase()}\n`;
        message += `📅 ${formatDate(transaction.created_at)}\n`;
        
        if (transaction.description) {
          message += `📝 ${transaction.description}\n`;
        }
        
        message += '\n';
      });

      // Pagination info
      const totalPages = Math.ceil(history.count / limit);
      message += `📄 Page ${page} of ${totalPages} (${history.count} total)`;

      const keyboard = [];
      
      if (page > 1) {
        keyboard.push([
          { text: '⬅️ Previous', callback_data: `transactions_${page - 1}` }
        ]);
      }
      
      if (page < totalPages) {
        keyboard.push([
          { text: '➡️ Next', callback_data: `transactions_${page + 1}` }
        ]);
      }
      
      keyboard.push([
        { text: '🔙 Back to Balance', callback_data: 'balance' }
      ]);

      await ctx.editMessageText(message, {
        reply_markup: { inline_keyboard: keyboard }
      });
    } catch (error) {
      logger.error('Error in handleTransactionHistory:', error);
      await ctx.reply('❌ Failed to load transaction history.');
    }
  }

  // Handle withdrawal (placeholder)
  static async handleWithdrawal(ctx) {
    try {
      const withdrawalMessage = `
💸 Withdrawal

Withdrawal feature is currently under maintenance.

For manual withdrawals, please contact our support team:
${process.env.SUPPORT_USERNAME || '@Support'}

Requirements:
• Minimum withdrawal: $${process.env.MIN_WITHDRAWAL || 10}
• Processing time: 24-48 hours
• Supported methods: BTC, ETH, USDT
      `;

      await ctx.editMessageText(withdrawalMessage, Keyboards.backButton('balance'));
    } catch (error) {
      logger.error('Error in handleWithdrawal:', error);
      await ctx.reply('❌ Failed to load withdrawal information.');
    }
  }
}

module.exports = BalanceService;