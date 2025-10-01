require('dotenv').config();
const { syncDatabase, User, Product, ProductStock } = require('./src/models');
const ProductController = require('./src/controllers/ProductController');
const logger = require('./src/utils/logger');

async function setupBot() {
  try {
    console.log('🔄 Setting up Telegram Shop Bot...');

    // Sync database
    console.log('📦 Synchronizing database...');
    await syncDatabase(false); // Don't force recreate

    // Create system user for products
    console.log('🤖 Creating system user...');
    let systemUser = await User.findByPk(1);
    if (!systemUser) {
      systemUser = await User.create({
        id: 1,
        telegram_id: 0,
        username: 'system',
        first_name: 'System',
        is_admin: true
      });
      console.log('✅ System user created');
    }

    // Create admin user if ADMIN_ID is provided
    if (process.env.ADMIN_ID) {
      console.log('👑 Setting up admin user...');
      
      const adminUser = await User.findOne({
        where: { telegram_id: process.env.ADMIN_ID }
      });

      if (adminUser) {
        await adminUser.update({ is_admin: true });
        console.log(`✅ Admin privileges granted to user ID: ${process.env.ADMIN_ID}`);
      } else {
        console.log(`⚠️  Admin user not found. They need to start the bot first.`);
      }
    }

    // Create sample products
    console.log('📦 Creating sample products...');
    await createSampleProducts();

    console.log('✅ Bot setup completed successfully!');
    console.log('');
    console.log('📋 Next steps:');
    console.log('1. Update your .env file with your bot token and settings');
    console.log('2. Run \"npm start\" to start the bot');
    console.log('3. Start a chat with your bot in Telegram');
    console.log('4. Use /start command to begin');
    console.log('');
    console.log('🔧 Admin setup:');
    console.log('- Set your Telegram ID in ADMIN_ID environment variable');
    console.log('- Start the bot, then run this setup script again');
    console.log('- You will have admin access to manage products and users');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

async function createSampleProducts() {
  const sampleProducts = [
    {
      name: 'USA Phone Numbers',
      description: 'Premium USA phone numbers for verification. Instant delivery.',
      category: 'phone_numbers',
      price: 2.50,
      stock_quantity: 100,
      country: 'USA',
      provider: 'Premium',
      auto_delivery: true,
      min_order_quantity: 1,
      max_order_quantity: 10
    },
    {
      name: 'Instagram Aged Accounts',
      description: 'High-quality aged Instagram accounts with followers. 2+ years old.',
      category: 'instagram_accounts',
      price: 15.00,
      stock_quantity: 50,
      account_type: 'Aged',
      followers_count: 1000,
      verification_status: 'unverified',
      auto_delivery: true,
      min_order_quantity: 1,
      max_order_quantity: 5
    },
    {
      name: 'WhatsApp Business Numbers',
      description: 'Verified WhatsApp business numbers ready to use.',
      category: 'whatsapp_accounts',
      price: 5.00,
      stock_quantity: 75,
      country: 'USA',
      verification_status: 'verified',
      auto_delivery: true,
      min_order_quantity: 1,
      max_order_quantity: 10
    },
    {
      name: 'Google Accounts (Fresh)',
      description: 'Fresh Google accounts with phone verification.',
      category: 'google_accounts',
      price: 3.00,
      stock_quantity: 200,
      account_type: 'Fresh',
      verification_status: 'verified',
      auto_delivery: true,
      min_order_quantity: 1,
      max_order_quantity: 20
    },
    {
      name: 'Facebook Aged Accounts',
      description: 'Aged Facebook accounts with friend connections.',
      category: 'facebook_accounts',
      price: 8.00,
      stock_quantity: 30,
      account_type: 'Aged',
      verification_status: 'verified',
      auto_delivery: true,
      min_order_quantity: 1,
      max_order_quantity: 5
    },
    {
      name: 'Twitter Verified Accounts',
      description: 'Twitter accounts with email and phone verification.',
      category: 'twitter_accounts',
      price: 4.50,
      stock_quantity: 60,
      account_type: 'Verified',
      verification_status: 'verified',
      auto_delivery: true,
      min_order_quantity: 1,
      max_order_quantity: 10
    },
    {
      name: 'Discord Aged Accounts',
      description: 'Aged Discord accounts with server history.',
      category: 'discord_accounts',
      price: 2.00,
      stock_quantity: 100,
      account_type: 'Aged',
      auto_delivery: true,
      min_order_quantity: 1,
      max_order_quantity: 15
    }
  ];

  for (const productData of sampleProducts) {
    try {
      // Check if product already exists
      const existingProduct = await Product.findOne({
        where: { name: productData.name }
      });

      if (!existingProduct) {
        const product = await Product.create({
          ...productData,
          created_by: 1 // System user
        });

        // Add sample stock for each product
        await addSampleStock(product);
        
        console.log(`✅ Created product: ${product.name}`);
      } else {
        console.log(`⚠️  Product already exists: ${productData.name}`);
      }
    } catch (error) {
      console.error(`❌ Failed to create product ${productData.name}:`, error.message);
    }
  }
}

async function addSampleStock(product) {
  const stockCount = Math.min(product.stock_quantity, 10); // Add sample stock
  const stockData = [];

  for (let i = 1; i <= stockCount; i++) {
    let data = {};

    switch (product.category) {
      case 'phone_numbers':
        data = {
          number: `+1555${Math.floor(Math.random() * 1000000).toString().padStart(7, '0')}`,
          country: product.country,
          provider: product.provider || 'Premium'
        };
        break;

      case 'instagram_accounts':
        data = {
          username: `user_${Math.random().toString(36).substring(7)}`,
          password: Math.random().toString(36).substring(2, 15),
          email: `user${i}@example.com`,
          followers: product.followers_count || 1000,
          created_date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
        };
        break;

      case 'whatsapp_accounts':
        data = {
          number: `+1555${Math.floor(Math.random() * 1000000).toString().padStart(7, '0')}`,
          verification_code: Math.floor(Math.random() * 900000) + 100000,
          country: product.country || 'USA'
        };
        break;

      case 'google_accounts':
        data = {
          email: `testuser${i}@gmail.com`,
          password: Math.random().toString(36).substring(2, 15),
          recovery_email: `recovery${i}@example.com`,
          phone: `+1555${Math.floor(Math.random() * 1000000).toString().padStart(7, '0')}`
        };
        break;

      case 'facebook_accounts':
        data = {
          email: `fbuser${i}@example.com`,
          password: Math.random().toString(36).substring(2, 15),
          name: `Test User ${i}`,
          created_date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
        };
        break;

      case 'twitter_accounts':
        data = {
          username: `twitter_user_${Math.random().toString(36).substring(7)}`,
          password: Math.random().toString(36).substring(2, 15),
          email: `twitter${i}@example.com`,
          phone: `+1555${Math.floor(Math.random() * 1000000).toString().padStart(7, '0')}`
        };
        break;

      case 'discord_accounts':
        data = {
          email: `discord${i}@example.com`,
          password: Math.random().toString(36).substring(2, 15),
          username: `DiscordUser${i}`,
          discriminator: Math.floor(Math.random() * 9000) + 1000
        };
        break;

      default:
        data = {
          type: product.category,
          data: `Sample data for ${product.name} #${i}`
        };
    }

    stockData.push(data);
  }

  try {
    await ProductController.addBulkStock(product.id, stockData, 1); // System user
    console.log(`  📦 Added ${stockCount} stock items for ${product.name}`);
  } catch (error) {
    console.error(`  ❌ Failed to add stock for ${product.name}:`, error.message);
  }
}

// Run setup
setupBot();