const { testConnection, syncDatabase } = require('./src/models');
const { User, Product, ProductStock } = require('./src/models');

async function addSampleProducts() {
  try {
    console.log('🔄 Connecting to database...');
    await testConnection();
    await syncDatabase();

    console.log('📦 Adding sample products to catalog...');

    // Telegram Stars Products (Current official prices converted to USD)
    const telegramStarsProducts = [
      {
        name: '⭐ 50 Telegram Stars',
        description: 'Пакет из 50 Telegram Stars для поддержки каналов и ботов. Мгновенная доставка на ваш аккаунт.',
        category: 'telegram_stars',
        price: 0.035,
        stock_quantity: 1000,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 50
      },
      {
        name: '⭐ 100 Telegram Stars',
        description: 'Пакет из 100 Telegram Stars. Отличный выбор для активных пользователей.',
        category: 'telegram_stars',
        price: 0.07,
        stock_quantity: 1000,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 25
      },
      {
        name: '⭐ 250 Telegram Stars',
        description: 'Пакет из 250 Telegram Stars. Популярный выбор среди пользователей.',
        category: 'telegram_stars',
        price: 0.16,
        stock_quantity: 1000,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 10
      },
      {
        name: '⭐ 500 Telegram Stars',
        description: 'Пакет из 500 Telegram Stars. Выгодный пакет для частого использования.',
        category: 'telegram_stars',
        price: 0.31,
        stock_quantity: 1000,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 10
      },
      {
        name: '⭐ 1000 Telegram Stars',
        description: 'Пакет из 1000 Telegram Stars. Лучшее соотношение цены и качества.',
        category: 'telegram_stars',
        price: 0.60,
        stock_quantity: 1000,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 5
      },
      {
        name: '⭐ 2500 Telegram Stars',
        description: 'Пакет из 2500 Telegram Stars. Для серьёзных пользователей и бизнеса.',
        category: 'telegram_stars',
        price: 1.46,
        stock_quantity: 500,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 3
      },
      {
        name: '⭐ 5000 Telegram Stars',
        description: 'Пакет из 5000 Telegram Stars. Максимальный пакет с лучшей скидкой.',
        category: 'telegram_stars',
        price: 2.92,
        stock_quantity: 250,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 2
      }
    ];

    // Popular Social Media Premium Accounts
    const premiumSocialProducts = [
      {
        name: '📸 Instagram Premium Account',
        description: 'Верифицированный Instagram аккаунт с галочкой, 10K+ подписчиков, активная аудитория.',
        category: 'instagram_premium',
        price: 89.99,
        stock_quantity: 50,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 1
      },
      {
        name: '🎵 TikTok Verified Account',
        description: 'Верифицированный TikTok аккаунт с синей галочкой, 50K+ подписчиков, высокие просмотры.',
        category: 'tiktok_verified',
        price: 149.99,
        stock_quantity: 25,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 1
      },
      {
        name: '🐦 Twitter/X Blue Verified',
        description: 'Twitter/X аккаунт с синей галочкой, 25K+ подписчиков, органический рост.',
        category: 'twitter_verified',
        price: 199.99,
        stock_quantity: 30,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 1
      },
      {
        name: '📺 YouTube Monetized Channel',
        description: 'Монетизированный YouTube канал, 10K+ подписчиков, готов к заработку.',
        category: 'youtube_monetized',
        price: 299.99,
        stock_quantity: 20,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 1
      },
      {
        name: '📘 Facebook Business Page',
        description: 'Бизнес страница Facebook с верификацией, 15K+ подписчиков, активная аудитория.',
        category: 'facebook_business',
        price: 129.99,
        stock_quantity: 35,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 1
      },
      {
        name: '💼 LinkedIn Premium Profile',
        description: 'LinkedIn Premium профиль с верификацией, 5K+ связей, для бизнеса.',
        category: 'linkedin_premium',
        price: 179.99,
        stock_quantity: 40,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 1
      }
    ];

    // Social Media Boosting Services
    const boostingServices = [
      // Instagram Boosting
      {
        name: '📸 1000 Instagram Followers',
        description: 'Качественные подписчики Instagram, живые аккаунты, постепенная накрутка.',
        category: 'instagram_boost',
        price: 12.99,
        stock_quantity: 10000,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 1,
        max_order_quantity: 50
      },
      {
        name: '❤️ 5000 Instagram Likes',
        description: 'Лайки для постов Instagram, быстрая доставка, безопасно для аккаунта.',
        category: 'instagram_boost',
        price: 8.99,
        stock_quantity: 10000,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 1,
        max_order_quantity: 20
      },
      // TikTok Boosting
      {
        name: '🎵 5000 TikTok Followers',
        description: 'Подписчики TikTok, высокое качество, постепенное добавление.',
        category: 'tiktok_boost',
        price: 18.99,
        stock_quantity: 5000,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 1,
        max_order_quantity: 20
      },
      {
        name: '❤️ 10000 TikTok Likes',
        description: 'Лайки для видео TikTok, быстрая накрутка, безопасно.',
        category: 'tiktok_boost',
        price: 11.99,
        stock_quantity: 8000,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 1,
        max_order_quantity: 30
      },
      // YouTube Boosting
      {
        name: '📺 2000 YouTube Subscribers',
        description: 'Подписчики YouTube канала, качественные аккаунты, медленная накрутка.',
        category: 'youtube_boost',
        price: 29.99,
        stock_quantity: 3000,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 1,
        max_order_quantity: 15
      },
      {
        name: '👍 5000 YouTube Likes',
        description: 'Лайки для YouTube видео, повышение рейтинга в поиске.',
        category: 'youtube_boost',
        price: 16.99,
        stock_quantity: 5000,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 1,
        max_order_quantity: 20
      },
      // Telegram Boosting
      {
        name: '📱 5000 Telegram Members',
        description: 'Участники Telegram канала/группы, активные пользователи.',
        category: 'telegram_boost',
        price: 35.99,
        stock_quantity: 2000,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 1,
        max_order_quantity: 10
      },
      {
        name: '👁️ 25000 Telegram Views',
        description: 'Просмотры постов Telegram канала, увеличение охвата.',
        category: 'telegram_boost',
        price: 14.99,
        stock_quantity: 5000,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 1,
        max_order_quantity: 25
      }
    ];

    // Add all products
    const allProducts = [...telegramStarsProducts, ...premiumSocialProducts, ...boostingServices];
    
    // Create admin user if not exists
    let adminUser = await User.findOne({ where: { is_admin: true } });
    if (!adminUser) {
      adminUser = await User.create({
        telegram_id: 123456789,
        username: 'admin',
        first_name: 'Admin',
        is_admin: true,
        balance: 0,
        total_spent: 0,
        total_earned: 0
      });
    }
    
    for (const productData of allProducts) {
      try {
        const product = await Product.create({
          ...productData,
          created_by: adminUser.id
        });
        console.log(`✅ Added: ${product.name} - $${product.price}`);
      } catch (error) {
        console.log(`❌ Failed to add product: ${productData.name} - ${error.message}`);
      }
    }

    console.log('🎉 Sample products added successfully!');
    console.log(`📊 Total products added: ${allProducts.length}`);
    console.log('');
    console.log('🛍️ Categories added:');
    console.log('  ⭐ Telegram Stars (7 packages)');
    console.log('  🔥 Popular Social Media Premium (6 types)');
    console.log('  📈 Social Media Boosting Services (8+ services)');
    console.log('');
    console.log('💡 To manage products, use admin commands in your bot:');
    console.log('   /добавить_товар - Add new products');
    console.log('   /добавить_сток - Add inventory to existing products');

  } catch (error) {
    console.error('❌ Failed to add sample products:', error);
  } finally {
    process.exit(0);
  }
}

// Run the script
addSampleProducts();