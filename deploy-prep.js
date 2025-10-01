// deploy-prep.js - Prepare bot for 24/7 deployment

const fs = require('fs');
const path = require('path');

function createDeploymentFiles() {
  console.log('🚀 Preparing bot for 24/7 deployment...');

  // 1. Create PM2 ecosystem file
  const ecosystemConfig = `module.exports = {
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
};`;

  fs.writeFileSync('ecosystem.config.js', ecosystemConfig);
  console.log('✅ Created ecosystem.config.js');

  // 2. Create Dockerfile
  const dockerfile = `FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY . .

# Create logs directory
RUN mkdir -p logs

# Expose port
EXPOSE 3000

# Start bot
CMD ["node", "src/bot.js"]`;

  fs.writeFileSync('Dockerfile', dockerfile);
  console.log('✅ Created Dockerfile');

  // 3. Create docker-compose.yml
  const dockerCompose = `version: '3.8'
services:
  telegram-bot:
    build: .
    restart: unless-stopped
    environment:
      - BOT_TOKEN=\${BOT_TOKEN}
      - ADMIN_ID=\${ADMIN_ID}
      - NODE_ENV=production
    volumes:
      - ./database:/app/database
      - ./logs:/app/logs
    ports:
      - "3000:3000"`;

  fs.writeFileSync('docker-compose.yml', dockerCompose);
  console.log('✅ Created docker-compose.yml');

  // 4. Create .dockerignore
  const dockerignore = `node_modules
npm-debug.log
.git
.env.local
*.md
.gitignore
README.md
logs/*
database/*.db-journal`;

  fs.writeFileSync('.dockerignore', dockerignore);
  console.log('✅ Created .dockerignore');

  // 5. Create start script for VPS
  const startScript = `#!/bin/bash

echo "🚀 Starting Telegram Shop Bot..."

# Install Node.js if not installed
if ! command -v node &> /dev/null; then
    echo "📦 Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# Install PM2 if not installed
if ! command -v pm2 &> /dev/null; then
    echo "📦 Installing PM2..."
    sudo npm install -g pm2
fi

# Create logs directory
mkdir -p logs

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Start with PM2
echo "🤖 Starting bot with PM2..."
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup

echo "✅ Bot is now running 24/7!"
echo "📊 Check status: pm2 status"
echo "📝 View logs: pm2 logs telegram-shop-bot"
echo "🔄 Restart: pm2 restart telegram-shop-bot"`;

  fs.writeFileSync('start.sh', startScript);
  console.log('✅ Created start.sh');

  // 6. Create logs directory
  if (!fs.existsSync('logs')) {
    fs.mkdirSync('logs');
    console.log('✅ Created logs directory');
  }

  // 7. Update package.json with deployment scripts
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  packageJson.scripts = {
    ...packageJson.scripts,
    "deploy": "pm2 start ecosystem.config.js",
    "stop": "pm2 stop telegram-shop-bot",
    "restart": "pm2 restart telegram-shop-bot",
    "logs": "pm2 logs telegram-shop-bot",
    "monitor": "pm2 monit"
  };

  fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
  console.log('✅ Updated package.json with deployment scripts');

  // 8. Create health check endpoint
  const healthCheck = `const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'telegram-shop-bot'
  });
});

// Start health check server if in production
if (process.env.NODE_ENV === 'production') {
  app.listen(port, () => {
    console.log(\`🏥 Health check server running on port \${port}\`);
  });
}

module.exports = app;`;

  fs.writeFileSync('src/health.js', healthCheck);
  console.log('✅ Created health check endpoint');

  console.log('\n🎉 Deployment preparation complete!');
  console.log('\n📋 Next steps:');
  console.log('1. Choose a hosting platform (Railway, VPS, etc.)');
  console.log('2. Upload your files to the server');
  console.log('3. Set environment variables');
  console.log('4. Run deployment commands');
  console.log('\n📖 See DEPLOYMENT_GUIDE.md for detailed instructions');
}

// Run preparation
createDeploymentFiles();