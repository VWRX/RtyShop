#!/bin/bash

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
echo "🔄 Restart: pm2 restart telegram-shop-bot"