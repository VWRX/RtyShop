const { Product, User } = require('./src/models');
const logger = require('./src/utils/logger');

async function updateProductPrices() {
  try {
    console.log('🔄 Starting price update process...');
    
    // Define new adequate pricing structure (in USD)
    const categoryBasePrices = {
      'phone_numbers': 1.50,
      'instagram_accounts': 8.00,
      'whatsapp_accounts': 12.00,
      'google_accounts': 6.00,
      'facebook_accounts': 15.00,
      'twitter_accounts': 20.00,
      'linkedin_accounts': 25.00,
      'tiktok_accounts': 18.00,
      'youtube_accounts': 35.00,
      'discord_accounts': 8.00,
      'telegram_accounts': 10.00,
      'pinterest_accounts': 12.00,
      'snapchat_accounts': 15.00,
      'vk_accounts': 7.00,
      'telegram_stars': 1.00,
      'other': 10.00
    };
    
    // Get all products
    const products = await Product.findAll();
    console.log(`📦 Found ${products.length} products to update`);
    
    let updatedCount = 0;
    
    for (const product of products) {
      try {
        const category = product.category || 'other';
        let newPrice = categoryBasePrices[category] || 10.00;
        
        const name = product.name.toLowerCase();
        
        // Price adjustments based on product type
        if (name.includes('premium') || name.includes('verified')) newPrice *= 2;
        if (name.includes('aged') || name.includes('old')) newPrice *= 1.5;
        if (name.includes('business') || name.includes('commercial')) newPrice *= 2.5;
        if (name.includes('bulk') || name.includes('pack')) newPrice *= 0.8;
        
        // Update product price
        await product.update({ price: newPrice.toFixed(2) });
        updatedCount++;
        console.log(`✅ Updated ${product.name}: $${newPrice.toFixed(2)}`);
        
      } catch (error) {
        console.error(`❌ Error updating product ${product.id}:`, error.message);
      }
    }
    
    console.log(`\n🎉 Updated ${updatedCount}/${products.length} products`);
    
    // Create Telegram Stars products
    const adminUser = await User.findOne({ where: { is_admin: true } });
    if (adminUser) {
      const starsProducts = [
        { name: '⭐ 50 Telegram Stars', price: 2.00 },
        { name: '⭐ 100 Telegram Stars', price: 4.00 },
        { name: '⭐ 250 Telegram Stars', price: 9.00 },
        { name: '⭐ 500 Telegram Stars', price: 18.00 },
        { name: '⭐ 1000 Telegram Stars', price: 35.00 }
      ];
      
      for (const starProduct of starsProducts) {
        try {
          await Product.create({
            ...starProduct,
            category: 'telegram_stars',
            description: `Пакет Telegram Stars для поддержки каналов`,
            stock_quantity: 999999,
            is_active: true,
            created_by: adminUser.id
          });
          console.log(`⭐ Created: ${starProduct.name}`);
        } catch (error) {
          console.log(`ℹ️  ${starProduct.name} exists`);
        }
      }
    }
    
    console.log('✅ All updates completed!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

if (require.main === module) {
  updateProductPrices().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = updateProductPrices;