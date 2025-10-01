const https = require('https');
require('dotenv').config();

// Test if bot is responding
const token = process.env.BOT_TOKEN;
const url = `https://api.telegram.org/bot${token}/getMe`;

https.get(url, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      if (response.ok) {
        console.log('✅ Bot is registered with Telegram:');
        console.log(`   Name: ${response.result.first_name}`);
        console.log(`   Username: @${response.result.username}`);
        console.log(`   ID: ${response.result.id}`);
        console.log('\n🎉 Bot should be running now!');
        console.log('📱 Send /start to @RtyShopBot to test it');
      } else {
        console.log('❌ Bot registration issue:', response.description);
      }
    } catch (error) {
      console.log('❌ Error parsing response:', error.message);
    }
  });
}).on('error', (error) => {
  console.log('❌ Network error:', error.message);
}).setTimeout(5000, () => {
  console.log('❌ Request timeout - check network connection');
});