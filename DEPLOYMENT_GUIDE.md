# 🚀 24/7 Bot Deployment Guide

## 🔥 Quick Start Options

### 1. 🆓 Railway (Recommended - FREE)

Railway offers free hosting perfect for Telegram bots:

**Steps:**
1. Create account at [railway.app](https://railway.app)
2. Connect your GitHub account
3. Upload your bot code to GitHub
4. Deploy directly from GitHub

**Configuration:**
```bash
# Add these environment variables in Railway dashboard:
BOT_TOKEN=your_bot_token
ADMIN_ID=your_admin_id
PORT=3000
```

**Deployment Command:**
```json
{
  "scripts": {
    "start": "node src/bot.js",
    "build": "npm install"
  }
}
```

### 2. 🆓 Render (Alternative FREE option)

**Steps:**
1. Go to [render.com](https://render.com)
2. Create free account
3. Connect GitHub repository
4. Set build command: `npm install`
5. Set start command: `node src/bot.js`

### 3. 💰 VPS Hosting (Professional)

**Popular VPS Providers:**
- **DigitalOcean**: $5/month - Most reliable
- **Hetzner**: €3.29/month - Best price
- **Vultr**: $3.50/month - Good performance
- **Contabo**: €4.99/month - Great value

**VPS Setup Commands:**
```bash
# 1. Update system
sudo apt update && sudo apt upgrade -y

# 2. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 3. Install PM2 (Process Manager)
sudo npm install -g pm2

# 4. Upload your bot files
# (Use FileZilla, WinSCP, or git clone)

# 5. Install dependencies
npm install

# 6. Start bot with PM2
pm2 start src/bot.js --name "telegram-shop-bot"

# 7. Save PM2 configuration
pm2 save
pm2 startup
```

### 4. 🐳 Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 3000

CMD ["node", "src/bot.js"]
```

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  telegram-bot:
    build: .
    restart: unless-stopped
    environment:
      - BOT_TOKEN=${BOT_TOKEN}
      - ADMIN_ID=${ADMIN_ID}
    volumes:
      - ./database:/app/database
```

**Deploy with Docker:**
```bash
docker-compose up -d
```

## 🔧 Production Configuration

### Environment Variables (.env)
```env
# Bot Configuration
BOT_TOKEN=your_bot_token_here
ADMIN_ID=your_admin_id_here

# Database
DB_NAME=shop_bot.db
DB_PATH=./database/

# Security
NODE_ENV=production
LOG_LEVEL=info

# Optional: Add webhook for better performance
WEBHOOK_URL=https://yourdomain.com/webhook
PORT=3000
```

### PM2 Ecosystem File (ecosystem.config.js)
```javascript
module.exports = {
  apps: [{
    name: 'telegram-shop-bot',
    script: 'src/bot.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

## 📊 Monitoring & Maintenance

### PM2 Commands
```bash
# Check status
pm2 status

# View logs
pm2 logs telegram-shop-bot

# Restart bot
pm2 restart telegram-shop-bot

# Stop bot
pm2 stop telegram-shop-bot

# Monitor resources
pm2 monit
```

### Health Check Script
```javascript
// health-check.js
const https = require('https');

const BOT_TOKEN = process.env.BOT_TOKEN;
const url = `https://api.telegram.org/bot${BOT_TOKEN}/getMe`;

https.get(url, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const response = JSON.parse(data);
    if (response.ok) {
      console.log('✅ Bot is healthy');
      process.exit(0);
    } else {
      console.log('❌ Bot health check failed');
      process.exit(1);
    }
  });
}).on('error', (err) => {
  console.log('❌ Health check error:', err);
  process.exit(1);
});
```

## 🛡️ Security Best Practices

### 1. Firewall Setup (VPS)
```bash
# Allow only necessary ports
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### 2. SSL Certificate (Let's Encrypt)
```bash
sudo apt install certbot nginx
sudo certbot --nginx -d yourdomain.com
```

### 3. Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 💡 Cost Comparison

| Platform | Monthly Cost | Pros | Cons |
|----------|-------------|------|------|
| Railway | FREE | Easy setup, auto-deploy | Limited resources |
| Render | FREE | Simple, reliable | Sleep after inactivity |
| DigitalOcean | $5 | Full control, reliable | Requires setup |
| Hetzner | €3.29 | Cheapest VPS | EU only |
| Vultr | $3.50 | Global locations | Manual setup |

## 🚀 Quick Deploy Commands

### Option 1: Railway (Fastest)
```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login and deploy
railway login
railway init
railway up
```

### Option 2: VPS with PM2
```bash
# 1. Copy files to server
scp -r . user@your-server:/home/user/telegram-bot/

# 2. SSH into server
ssh user@your-server

# 3. Start bot
cd telegram-bot
npm install
pm2 start ecosystem.config.js
```

## 📞 Support

If you need help with deployment:
- **Free platforms**: Use Railway or Render documentation
- **VPS setup**: Contact your VPS provider support
- **Bot issues**: Check logs with `pm2 logs`

## 🎯 Recommendation

**For beginners**: Start with Railway (free and easy)
**For professionals**: Use DigitalOcean VPS with PM2
**For advanced users**: Docker deployment with monitoring

Your bot is now ready for 24/7 operation! 🚀