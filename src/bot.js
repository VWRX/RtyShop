require('dotenv').config();
const { Telegraf, session } = require('telegraf');
const { testConnection, syncDatabase } = require('./models');
const Keyboards = require('./keyboards/keyboards');
const UserController = require('./controllers/UserController');
const ProductController = require('./controllers/ProductController');
const OrderController = require('./controllers/OrderController');
const PaymentController = require('./controllers/PaymentController');
const AdminController = require('./controllers/AdminController');
const CartController = require('./controllers/CartController');
const BalanceService = require('./services/BalanceService');
const ReferralService = require('./services/ReferralService');
const ProfileService = require('./services/ProfileService');
const AdminService = require('./services/AdminService');
const CryptoBotService = require('./services/CryptoBotService');
const BoostingService = require('./services/BoostingService');
const AdminNotificationService = require('./services/AdminNotificationService');
const NotificationService = require('./services/NotificationService');
const CurrencyService = require('./services/CurrencyService');
const AdminHandlers = require('./handlers/AdminHandlers');
const { PerformanceOptimizer } = require('./utils/performance');
const { botCache } = require('./utils/cache');
const { formatPrice, formatDate, generateOrderNumber } = require('./utils/helpers');
const logger = require('./utils/logger');

class TelegramShopBot {
  constructor() {
    if (!process.env.BOT_TOKEN) {
      throw new Error('BOT_TOKEN is required in environment variables');
    }

    this.bot = new Telegraf(process.env.BOT_TOKEN);
    this.adminNotifications = new AdminNotificationService(this.bot);
    this.initializeMiddleware();
    this.initializeHandlers();
    
    // Initialize admin handlers
    this.adminHandlers = new AdminHandlers(this.bot);
  }

  initializeMiddleware() {
    // Session middleware
    this.bot.use(session({
      defaultSession: () => ({
        user: null,
        cart: [],
        currentProduct: null,
        awaitingInput: null,
        language: 'en'
      })
    }));

    // User middleware - register/update user on each interaction
    this.bot.use(async (ctx, next) => {
      try {
        if (ctx.from) {
          const userData = {
            telegram_id: ctx.from.id,
            username: ctx.from.username,
            first_name: ctx.from.first_name,
            last_name: ctx.from.last_name,
            language: ctx.from.language_code || 'ru'
          };

          const [user, created] = await UserController.findOrCreateUser(userData);
          ctx.session.user = user;
          
          // Send new user notification to admin
          if (created) {
            await this.adminNotifications.sendNewUserNotification(user);
          }
        }
        await next();
      } catch (error) {
        logger.error('User middleware error:', error);
        await ctx.reply('❌ An error occurred. Please try again.');
      }
    });

    // Admin check middleware
    this.bot.use(async (ctx, next) => {
      ctx.isAdmin = ctx.session.user && ctx.session.user.is_admin;
      await next();
    });

    // Anti-spam middleware
    this.bot.use(async (ctx, next) => {
      const now = Date.now();
      const userId = ctx.from?.id;
      
      if (!this.lastActivity) this.lastActivity = new Map();
      
      const lastTime = this.lastActivity.get(userId) || 0;
      if (now - lastTime < 200) {
        return;
      }
      
      this.lastActivity.set(userId, now);
      await next();
    });
  }

  initializeHandlers() {
    // Start command
    this.bot.start(async (ctx) => {
      try {
        const user = ctx.session.user;
        
        // Handle referral code from start parameter
        const startParam = ctx.message.text.split(' ')[1];
        if (startParam && startParam.length === 8) {
          await ReferralService.processReferralRegistration(ctx, startParam);
        }
        
        const welcomeMessage = `
✨ **Добро пожаловать в премиум магазин цифровых услуг!** ✨

👑 Здравствуйте, ${user.first_name}! Мы рады видеть вас в нашем элитном сообществе!

🎯 **Наши эксклюзивные услуги:**
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 📱 Номера телефонов (200+ стран) - проверенные   ┃
┃ 📸 Instagram аккаунты - выдержанные и свежие     ┃
┃ 💬 WhatsApp Business - с репутацией              ┃
┃ 🔍 Google аккаунты - верифицированные           ┃
┃ 📘 Facebook - с активной историей               ┃
┃ 🐦 Twitter/X - проверенные профили              ┃
┃ 🎮 Discord - с уровнями и значками              ┃
┃ 📺 YouTube каналы - с подписчиками              ┃
┃ 🎵 TikTok аккаунты - популярные                 ┃
┃ 💼 LinkedIn профили - профессиональные          ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

💎 **Криптобиржевые аккаунты (VIP):**
• 🟡 Binance - верифицированные, с историей торгов
• 🔴 Bybit - полная верификация KYC
• ⚫ OKX - с торговой репутацией  
• 🔵 Coinbase Pro - премиум статус

💰 **Безопасные способы оплаты:**
• ₿ Bitcoin (BTC) - мгновенное подтверждение
• Ξ Ethereum (ETH) - быстрые транзакции
• ₮ USDT (TRC20) - стабильная валюта
• 💳 Внутренний баланс - удобно и выгодно

🎁 **Эксклюзивная реферальная программа:**
Приглашайте друзей и получайте ${(parseFloat(process.env.REFERRAL_BONUS || 0.05) * 100)}% от каждой покупки!

🛡️ **Наши гарантии:**
• ✅ Мгновенная доставка (1-5 минут)
• 🔄 Бесплатная замена в течение 24 часов
• 🔒 100% конфиденциальность данных
• 💬 Поддержка 24/7

Пожалуйста, выберите нужную опцию из меню ниже:
        `;

        await ctx.reply(welcomeMessage, Keyboards.mainMenu(ctx.isAdmin));
      } catch (error) {
        logger.error('Start command error:', error);
        await ctx.reply('❌ Welcome message failed. Please try again.');
      }
    });

    // Main menu callback
    this.bot.action('main_menu', async (ctx) => {
      try {
        await ctx.answerCbQuery();
        const user = ctx.session.user;
        
        const welcomeMessage = `
✨ **Добро пожаловать в премиум магазин цифровых услуг!** ✨

👑 Здравствуйте, ${user.first_name}! Мы рады видеть вас в нашем элитном сообществе!

Пожалуйста, выберите нужную опцию из меню ниже:
        `;

        await ctx.editMessageText(welcomeMessage, Keyboards.mainMenu(ctx.isAdmin));
      } catch (error) {
        logger.error('Main menu error:', error);
        await ctx.answerCbQuery('❌ Error loading main menu');
      }
    });

    // Admin panel command
    this.bot.command('admin', async (ctx) => {
      if (!ctx.isAdmin) {
        return await ctx.reply('❌ Access denied. Admin only.');
      }

      try {
        await ctx.reply('🔧 Admin Panel', Keyboards.adminPanel());
      } catch (error) {
        logger.error('Admin panel error:', error);
        await ctx.reply('❌ Error loading admin panel');
      }
    });

    // Shop/Catalog callback
    this.bot.action(['shop', 'catalog'], async (ctx) => {
      try {
        await ctx.answerCbQuery();
        
        const shopMessage = `
🏪 **Shop Categories**

💡 **Popular Services:**
• 📱 Phone Numbers (200+ countries)
• 📸 Instagram Accounts
• 💬 WhatsApp Business
• 🔍 Google Accounts
• 📸 Facebook Profiles
• 🐦 Twitter/X Accounts
• 🎮 Discord Premium

🎁 **Special Offers:**
• ⭐ Telegram Stars
• 📈 Social Media Boosting
• 💱 Crypto Exchange Accounts

🛒 Select a category to browse products:
        `;

        await ctx.editMessageText(
          shopMessage,
          Keyboards.shopCategories()
        );
      } catch (error) {
        logger.error('Shop action error:', error);
        await ctx.answerCbQuery('❌ Error loading shop');
      }
    });

    // Profile callback
    this.bot.action('profile', async (ctx) => {
      try {
        await ctx.answerCbQuery();
        const user = ctx.session.user;
        const stats = await ProfileService.getUserStats(user.id);
        
        const profileMessage = `
👤 **Your Profile**

🆔 ID: ${user.id}
📛 Name: ${user.first_name} ${user.last_name || ''}
👤 Username: @${user.username || 'not_set'}
🗣️ Language: ${user.language}
💰 Balance: $${user.balance.toFixed(2)}
📅 Member since: ${formatDate(user.created_at)}

📊 **Statistics:**
🛒 Total orders: ${stats.total_orders}
💸 Total spent: $${stats.total_spent.toFixed(2)}
👥 Referrals: ${stats.total_referrals}
💰 Referral earnings: $${stats.referral_earnings.toFixed(2)}

🔗 **Your referral link:**
\`${process.env.BOT_URL}?start=${user.referral_code}\`
        `;

        await ctx.editMessageText(
          profileMessage,
          Keyboards.profileMenu()
        );
      } catch (error) {
        logger.error('Profile action error:', error);
        await ctx.answerCbQuery('❌ Error loading profile');
      }
    });

    // Help and Support callbacks
    this.bot.action(['support', 'help'], async (ctx) => {
      try {
        await ctx.answerCbQuery();
        
        const supportMessage = `
🆘 **Customer Support**

📞 **Contact Methods:**
👤 Support: ${process.env.SUPPORT_USERNAME || '@Support'}
📢 Channel: ${process.env.CHANNEL_USERNAME || '@Channel'}

⏰ **Response Time:**
🕐 Average: 5-15 minutes
🕚 Support hours: 24/7

❓ **Common Questions:**
• Payment not confirmed? Wait 10-15 minutes
• Product issues? Contact support immediately
• Account problems? We're here to help

💡 **Before contacting:**
• Check your order status
• Verify payment details
• Read our FAQ
        `;

        await ctx.editMessageText(
          supportMessage,
          Keyboards.contactSupport()
        );
      } catch (error) {
        logger.error('Support action error:', error);
        await ctx.answerCbQuery('❌ Error loading support');
      }
    });

    // Balance callback
    this.bot.action('balance', async (ctx) => {
      try {
        await ctx.answerCbQuery();
        const user = ctx.session.user;
        
        const balanceMessage = `
💰 **Your Balance**

💳 Current Balance: $${user.balance.toFixed(2)}

💡 **Quick Actions:**
• Deposit funds to start shopping
• View transaction history
• Withdraw available balance

📊 **Balance Info:**
• Minimum deposit: $${process.env.MIN_DEPOSIT || 1}
• Maximum deposit: $${process.env.MAX_DEPOSIT || 100000}
• Processing time: Instant for crypto
        `;

        await ctx.editMessageText(
          balanceMessage,
          Keyboards.balanceMenu()
        );
      } catch (error) {
        logger.error('Balance action error:', error);
        await ctx.answerCbQuery('❌ Error loading balance');
      }
    });

    // Cart callback
    this.bot.action('cart', async (ctx) => {
      try {
        await ctx.answerCbQuery();
        
        const cartMessage = `
🛒 **Your Shopping Cart**

📦 No items in cart yet

💡 **Get Started:**
• Browse our catalog
• Add products to cart
• Proceed to checkout

🎁 **Special Offers:**
• Bulk discounts available
• Referral bonuses
• Loyalty rewards
        `;

        await ctx.editMessageText(
          cartMessage,
          Keyboards.cart(false)
        );
      } catch (error) {
        logger.error('Cart action error:', error);
        await ctx.answerCbQuery('❌ Error loading cart');
      }
    });

    // Referrals callback
    this.bot.action('referrals', async (ctx) => {
      try {
        await ctx.answerCbQuery();
        const user = ctx.session.user;
        
        const referralMessage = `
👥 **Referral Program**

🔗 **Your referral link:**
\`${process.env.BOT_URL || 'https://t.me/RtyShopBot'}?start=${user.referral_code || 'REF' + user.id}\`

📊 **Your Statistics:**
👥 Total referrals: 0
💰 Total earnings: $0.00
💸 Today's earnings: $0.00

🎁 **How it works:**
• Share your link with friends
• Earn ${(parseFloat(process.env.REFERRAL_BONUS || 0.05) * 100)}% on their purchases
• Get instant payouts to your balance
• No limits on earnings!

💡 **Tips:**
• Share on social media
• Tell friends about our quality
• More referrals = more earnings!
        `;

        await ctx.editMessageText(
          referralMessage,
          Keyboards.backButton('main_menu')
        );
      } catch (error) {
        logger.error('Referrals action error:', error);
        await ctx.answerCbQuery('❌ Error loading referrals');
      }
    });

    // Orders callback
    this.bot.action('orders', async (ctx) => {
      try {
        await ctx.answerCbQuery();
        
        const ordersMessage = `
📋 **Your Orders**

📦 No orders found yet

💡 **Get Started:**
• Browse our products
• Make your first purchase
• Track order status here

🎯 **Order Features:**
• Instant delivery
• 24/7 support
• Money-back guarantee
        `;

        await ctx.editMessageText(
          ordersMessage,
          Keyboards.backButton('main_menu')
        );
      } catch (error) {
        logger.error('Orders action error:', error);
        await ctx.answerCbQuery('❌ Error loading orders');
      }
    });

    // Settings callback
    this.bot.action('settings', async (ctx) => {
      try {
        await ctx.answerCbQuery();
        
        const settingsMessage = `
⚙️ **Settings**

🌐 **Language:** ${ctx.session.user.language || 'English'}
💱 **Currency:** USD ($)
🔔 **Notifications:** Enabled

📱 **Account Settings:**
• Customize your experience
• Update preferences
• Contact support
        `;

        await ctx.editMessageText(
          settingsMessage,
          Keyboards.settings()
        );
      } catch (error) {
        logger.error('Settings action error:', error);
        await ctx.answerCbQuery('❌ Error loading settings');
      }
    });

    // Text message handler for awaiting input
    this.bot.on('text', async (ctx) => {
      try {
        if (!ctx.session.awaitingInput) {
          return;
        }

        const input = ctx.message.text.trim();
        const inputType = ctx.session.awaitingInput.type;

        switch (inputType) {
          case 'deposit_amount': {
            const amount = parseFloat(input);
            
            if (isNaN(amount) || amount < 10) {
              return await ctx.reply('❌ Invalid amount. Minimum deposit is $10.');
            }

            const method = ctx.session.awaitingInput.method;
            
            try {
              // Create deposit payment
              const payment = await PaymentController.createPayment(
                ctx.session.user.id,
                amount,
                method
              );

              if (payment) {
                ctx.session.awaitingInput = null;
                
                const paymentMessage = `
💳 **Deposit Payment**

💰 Amount: ${payment.crypto_amount} ${method.toUpperCase()}
📍 Address: \`${payment.crypto_address}\`
⏰ Expires: ${formatDate(payment.expires_at)}

📱 Send exact amount to the address above
⚠️ Payment expires in 30 minutes
🔍 Confirmation is automatic
                `;

                await ctx.reply(
                  paymentMessage,
                  Keyboards.paymentStatus(payment.id)
                );

                // Monitor payment
                this.monitorPayment(payment.id, ctx);
              } else {
                await ctx.reply('❌ Error creating payment. Please try again.');
              }
            } catch (error) {
              logger.error('Deposit payment error:', error);
              await ctx.reply('❌ Error creating payment. Please try again.');
            }
            break;
          }

          default:
            ctx.session.awaitingInput = null;
            break;
        }
      } catch (error) {
        logger.error('Text handler error:', error);
        ctx.session.awaitingInput = null;
      }
    });

    // Error handler
    this.bot.catch((err, ctx) => {
      logger.error('Bot error:', err);
      if (ctx) {
        ctx.reply('❌ An unexpected error occurred. Please try again.').catch(() => {});
      }
    });
  }

  async monitorPayment(paymentId, ctx) {
    try {
      const checkInterval = setInterval(async () => {
        try {
          const payment = await PaymentController.getPaymentStatus(paymentId);
          
          if (payment && payment.status === 'confirmed') {
            clearInterval(checkInterval);
            
            // Process successful payment
            await BalanceService.addBalance(payment.user_id, payment.amount);
            
            // Update user session balance
            const updatedUser = await UserController.getUserById(payment.user_id);
            if (ctx.session.user.id === payment.user_id) {
              ctx.session.user.balance = updatedUser.balance;
            }

            await ctx.reply(
              `✅ **Payment Confirmed!**

💰 Amount: $${payment.amount.toFixed(2)}
💳 Method: ${payment.method.toUpperCase()}

🎉 Funds added to your balance!`,
              Keyboards.backButton('main_menu')
            );

            // Send admin notification
            await this.adminNotifications.sendDepositNotification(payment, updatedUser);
          } else if (payment && payment.status === 'expired') {
            clearInterval(checkInterval);
            await ctx.reply('⏰ Payment expired. Please create a new deposit.');
          }
        } catch (error) {
          logger.error('Payment monitoring error:', error);
          clearInterval(checkInterval);
        }
      }, 30000); // Check every 30 seconds

      // Clear interval after 35 minutes
      setTimeout(() => {
        clearInterval(checkInterval);
      }, 35 * 60 * 1000);
    } catch (error) {
      logger.error('Monitor payment error:', error);
    }
  }

  async start() {
    try {
      // Test database connection
      await testConnection();
      logger.info('Database connection successful');

      // Sync database models
      await syncDatabase();
      logger.info('Database models synchronized');

      // Currency service auto-initializes with constructor
      logger.info('Currency service ready');

      console.log('Starting bot...');
      
      // Clean up any existing webhooks first
      try {
        await this.bot.telegram.deleteWebhook({ drop_pending_updates: true });
        logger.info('Webhook cleaned up');
      } catch (cleanupError) {
        logger.warn('Webhook cleanup warning:', cleanupError.message);
      }
      
      // Start the bot with polling and retry logic
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          await this.bot.launch({
            polling: {
              timeout: 30,
              limit: 100
            },
            dropPendingUpdates: true
          });
          break; // Success, exit retry loop
        } catch (launchError) {
          retryCount++;
          if (launchError.code === 409) {
            logger.warn(`Bot conflict detected (attempt ${retryCount}/${maxRetries}), retrying in 3 seconds...`);
            if (retryCount < maxRetries) {
              await new Promise(resolve => setTimeout(resolve, 3000));
              continue;
            }
          }
          throw launchError; // Re-throw if not a 409 or max retries reached
        }
      }
      
      logger.info('Telegram bot started successfully');

      // Enable graceful stop
      process.once('SIGINT', () => this.bot.stop('SIGINT'));
      process.once('SIGTERM', () => this.bot.stop('SIGTERM'));

      console.log('🚀 Telegram Shop Bot is running!');
      console.log('Bot username: @RtyShopBot');
      console.log('Press Ctrl+C to stop the bot');
    } catch (error) {
      logger.error('Failed to start bot:', error);
      console.error('Bot startup failed:', error.message);
      
      if (error.code === 409) {
        console.log('\n🔧 CONFLICT RESOLUTION:');
        console.log('Another bot instance is running. Solutions:');
        console.log('1. Wait 60 seconds and try again');
        console.log('2. Run: node cleanup-bot.js');
        console.log('3. Check if bot is running elsewhere');
      }
      
      process.exit(1);
    }
  }
}

// Initialize and start the bot
const bot = new TelegramShopBot();
bot.start();

module.exports = TelegramShopBot;