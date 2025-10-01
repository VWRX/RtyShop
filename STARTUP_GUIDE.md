# 🚀 Telegram Shop Bot - Quick Start Guide

## 📋 Prerequisites

1. **Node.js** (v16 or higher)
2. **Telegram Bot Token** from [@BotFather](https://t.me/BotFather)
3. **Your Telegram User ID** (get it from [@userinfobot](https://t.me/userinfobot))

## 🛠️ Setup Instructions

### Step 1: Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your settings:
   ```env
   BOT_TOKEN=YOUR_BOT_TOKEN_FROM_BOTFATHER
   ADMIN_ID=YOUR_TELEGRAM_USER_ID
   
   # Optional: Update crypto wallet addresses
   BITCOIN_WALLET=your_bitcoin_address
   ETHEREUM_WALLET=your_ethereum_address
   USDT_WALLET=your_usdt_address
   ```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Setup Database and Sample Data

```bash
node setup.js
```

### Step 4: Start the Bot

```bash
npm start
```

## 🎯 First Steps

1. **Start your bot** in Telegram by searching for your bot username
2. **Send `/start`** to initialize your account
3. **Explore the shop** - browse categories and products
4. **Test the referral system** by sharing your referral link

## 👑 Admin Features

If you set your `ADMIN_ID` correctly, you'll have access to:

- 🔧 Admin Panel (via menu)
- 📊 Bot Statistics
- 👥 User Management
- 📦 Product Management
- 💰 Transaction Monitoring
- 📢 Broadcast Messages

## 💰 Payment Setup

### For Testing:
- Products include sample data
- Use \"Account Balance\" payment method
- Add balance via crypto deposit simulation

### For Production:
1. **Update wallet addresses** in `.env`
2. **Integrate real crypto APIs** in `PaymentController.js`
3. **Set up webhook monitoring** for payment confirmations
4. **Configure price APIs** (CoinMarketCap, etc.)

## 📦 Adding Products

### Via Admin Panel:
1. Access Admin Panel from bot menu
2. Go to \"Manage Products\"
3. Add products with details
4. Upload stock data

### Programmatically:
```javascript
const ProductController = require('./src/controllers/ProductController');

// Add product
const product = await ProductController.createProduct({
  name: 'Product Name',
  description: 'Product description',
  category: 'phone_numbers', // or other category
  price: 10.00,
  stock_quantity: 100
}, adminUserId);

// Add stock
const stockData = [
  { number: '+1234567890', country: 'USA' },
  // ... more stock items
];

await ProductController.addBulkStock(product.id, stockData, adminUserId);
```

## 🔧 Customization

### Adding New Product Categories:
1. Update enum in `src/models/Product.js`
2. Add category handler in `src/keyboards/keyboards.js`
3. Update validation in `ProductController.js`

### Adding New Payment Methods:
1. Update payment handlers in `src/controllers/PaymentController.js`
2. Add keyboard options in `src/keyboards/keyboards.js`
3. Implement blockchain integration

### Customizing Messages:
- Edit messages in `src/bot.js`
- Update keyboard layouts in `src/keyboards/keyboards.js`
- Modify helper functions in `src/utils/helpers.js`

## 📊 Monitoring

### Logs:
- Check `logs/` directory for daily log files
- Monitor console output for real-time info

### Database:
- SQLite database stored in `database/shop_bot.db`
- Use any SQLite browser to inspect data

## 🚨 Security Notes

1. **Keep your `.env` file secure** - never commit it to version control
2. **Use HTTPS webhooks** in production
3. **Validate all user inputs**
4. **Monitor for spam/abuse**
5. **Regular database backups**
6. **Use secure crypto wallet addresses**

## 🆘 Troubleshooting

### Bot doesn't respond:
- Check bot token in `.env`
- Verify bot is started with `npm start`
- Check console for error messages

### Database errors:
- Run `node setup.js` again
- Check file permissions in `database/` folder

### Payment issues:
- Verify wallet addresses are correct
- Check crypto API integrations
- Monitor transaction logs

### Admin access not working:
- Verify `ADMIN_ID` in `.env` matches your Telegram user ID
- Start the bot first, then run setup script
- Check logs for admin user creation

## 🤝 Support

For support and questions:
1. Check the logs in `logs/` directory
2. Review the console output
3. Verify your configuration
4. Test with simple commands first

## 📈 Scaling for Production

1. **Use PostgreSQL** instead of SQLite
2. **Implement Redis** for session storage
3. **Add rate limiting**
4. **Set up monitoring** (Prometheus, etc.)
5. **Use PM2** for process management
6. **Implement backup strategies**
7. **Add comprehensive logging**
8. **Use environment-specific configs**

---

**Happy selling! 🛒💰**