require('dotenv').config();
const { Telegraf } = require('telegraf');

const bot = new Telegraf(process.env.BOT_TOKEN);

async function clearWebhook() {
  try {
    console.log('🔄 Clearing webhook...');
    await bot.telegram.deleteWebhook();
    console.log('✅ Webhook cleared successfully!');
    console.log('🤖 Bot is now ready to start with polling');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing webhook:', error);
    process.exit(1);
  }
}

clearWebhook();