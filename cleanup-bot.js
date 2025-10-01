require('dotenv').config();
const https = require('https');

const token = process.env.BOT_TOKEN;

console.log('🔧 Cleaning up bot conflicts...');

// Function to make API call
function telegramAPI(method, params = {}) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(params);
    
    const options = {
      hostname: 'api.telegram.org',
      port: 443,
      path: `/bot${token}/${method}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          resolve(response);
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

async function cleanup() {
  try {
    // 1. Delete webhook to stop webhook mode
    console.log('1. Deleting webhook...');
    const webhookResult = await telegramAPI('deleteWebhook', { drop_pending_updates: true });
    console.log('✅ Webhook deleted:', webhookResult.ok ? 'Success' : webhookResult.description);

    // 2. Get bot info to verify connection
    console.log('2. Checking bot info...');
    const botInfo = await telegramAPI('getMe');
    if (botInfo.ok) {
      console.log('✅ Bot info:', botInfo.result.username);
    } else {
      console.log('❌ Bot info failed:', botInfo.description);
    }

    // 3. Clear pending updates
    console.log('3. Clearing pending updates...');
    const updatesResult = await telegramAPI('getUpdates', { 
      offset: -1,
      limit: 1,
      timeout: 0
    });
    console.log('✅ Updates cleared:', updatesResult.ok ? 'Success' : updatesResult.description);

    console.log('\n🎉 Bot cleanup completed! You can now start the bot safely.');
    
  } catch (error) {
    console.error('❌ Cleanup failed:', error.message);
  }
}

cleanup();