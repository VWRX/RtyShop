# 📋 Telegram Shop Bot - Configuration Guide

## 🔐 Environment Variables

### Required Settings

```env
# Bot Configuration
BOT_TOKEN=123456789:ABCDEF1234567890abcdef1234567890ABC
ADMIN_ID=123456789

# Database
DB_NAME=shop_bot.db
DB_PATH=./database/
```

### Crypto Payment Settings

```env
# Wallet Addresses (IMPORTANT: Use your real addresses!)
BITCOIN_WALLET=1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa
ETHEREUM_WALLET=0x742D35Cc6630C0532c274CF522D5F95e672d8a20
USDT_WALLET=TQn9Y2khEsLMM2fV3sRUvMbynPbQ0Zv6d8

# API Keys for real crypto prices
COINMARKETCAP_API_KEY=your-cmc-api-key
BLOCKCHAIN_API_KEY=your-blockchain-api-key
```

### Bot Information

```env
# Social Links
BOT_USERNAME=@YourShopBot
SUPPORT_USERNAME=@YourSupport
CHANNEL_USERNAME=@YourChannel
```

### Payment Limits

```env
# Deposit/Withdrawal Limits (USD)
MIN_DEPOSIT=5
MAX_DEPOSIT=10000
MIN_WITHDRAWAL=10

# Payment timeout (seconds)
PAYMENT_TIMEOUT=3600
```

### Referral System

```env
# Referral bonus rate (5% = 0.05)
REFERRAL_BONUS=0.05
```

## 🚀 Getting Your Bot Token

1. Open Telegram and search for [@BotFather](https://t.me/BotFather)
2. Send `/newbot` command
3. Choose a name for your bot (e.g., \"My Shop Bot\")
4. Choose a username (must end with \"bot\", e.g., \"myshopbot\")
5. Copy the token from BotFather
6. Paste it in your `.env` file as `BOT_TOKEN`

## 👤 Getting Your User ID

1. Open Telegram and search for [@userinfobot](https://t.me/userinfobot)
2. Send any message to the bot
3. Copy your User ID from the response  
4. Paste it in your `.env` file as `ADMIN_ID`

## 💰 Crypto Wallet Setup

### Bitcoin (BTC)
- Use a **Bitcoin address** (starts with 1, 3, or bc1)
- Example: `1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa`
- For testing: Use any valid Bitcoin address

### Ethereum (ETH)
- Use an **Ethereum address** (starts with 0x)
- Example: `0x742D35Cc6630C0532c274CF522D5F95e672d8a20`
- For testing: Use any valid Ethereum address

### USDT (TRC20)
- Use a **Tron address** (starts with T)
- Example: `TQn9Y2khEsLMM2fV3sRUvMbynPbQ0Zv6d8`
- For testing: Use any valid Tron address

⚠️ **Important**: In production, use addresses from wallets you control!

## 🔧 Advanced Configuration

### Database Options

```env
# For production, consider PostgreSQL
DB_TYPE=sqlite  # or 'postgres'
DB_HOST=localhost
DB_PORT=5432
DB_NAME=telegram_shop
DB_USER=postgres
DB_PASS=password
```

### API Integration

```env
# CoinMarketCap for real crypto prices
COINMARKETCAP_API_KEY=your-api-key
COINMARKETCAP_BASE_URL=https://pro-api.coinmarketcap.com

# Blockchain APIs for payment verification
BLOCKCHAIN_API_KEY=your-blockchain-api-key
BTCSCAN_API_KEY=your-btcscan-key
ETHERSCAN_API_KEY=your-etherscan-key
TRONSCAN_API_KEY=your-tronscan-key
```

### Security Settings

```env
# Rate limiting
RATE_LIMIT_WINDOW=60000  # 1 minute
RATE_LIMIT_MAX=30        # 30 requests per minute

# Session security
SESSION_SECRET=your-super-secret-session-key
SESSION_TIMEOUT=86400    # 24 hours

# Bot security
WEBHOOK_SECRET=your-webhook-secret
ALLOWED_UPDATES=[\"message\", \"callback_query\"]
```

## 📊 Monitoring & Logging

```env
# Logging levels: error, warn, info, debug
LOG_LEVEL=info
LOG_FILE_PATH=./logs/
LOG_MAX_SIZE=10485760  # 10MB
LOG_MAX_FILES=5

# Monitoring
MONITORING_ENABLED=true
METRICS_PORT=9090
HEALTH_CHECK_PORT=8080
```

## 🌐 Internationalization

```env
# Default language
DEFAULT_LANGUAGE=en

# Supported languages
SUPPORTED_LANGUAGES=en,ru,es,de,fr

# Currency display
DEFAULT_CURRENCY=USD
CURRENCY_PRECISION=2
```

## 🛠️ Development Settings

```env
# Development mode
NODE_ENV=development  # or 'production'
DEBUG=true

# Hot reload
HOT_RELOAD=true
WATCH_FILES=true

# Test settings
TEST_BOT_TOKEN=your-test-bot-token
TEST_ADMIN_ID=your-test-admin-id
```

## 📁 File Structure

```
/telegram-shop-bot/
├── .env                 # Your configuration
├── .env.example         # Configuration template
├── src/
│   ├── bot.js          # Main bot file
│   ├── models/         # Database models
│   ├── controllers/    # Business logic
│   ├── services/       # Service layer
│   ├── keyboards/      # Telegram keyboards
│   └── utils/          # Helper functions
├── database/           # SQLite database
├── logs/              # Log files
├── setup.js           # Setup script
└── package.json       # Dependencies
```

## ✅ Configuration Checklist

- [ ] Bot token from BotFather
- [ ] Admin user ID
- [ ] Crypto wallet addresses (your own!)
- [ ] Support/channel usernames
- [ ] Payment limits set appropriately
- [ ] Referral bonus rate configured
- [ ] Database path accessible
- [ ] Log directory writable
- [ ] Environment variables loaded
- [ ] Setup script executed

## 🚨 Security Checklist

- [ ] `.env` file not in version control
- [ ] Strong session secrets
- [ ] Rate limiting enabled
- [ ] Input validation active
- [ ] Admin access restricted
- [ ] Crypto addresses verified
- [ ] API keys secured
- [ ] Logs properly rotated
- [ ] Database backups configured
- [ ] SSL/TLS for webhooks

---

**Ready to launch! 🚀**

After configuration:
1. Run `npm run setup`
2. Run `npm start`
3. Test with your Telegram bot
4. Set up monitoring
5. Launch to users!"