const { testConnection, syncDatabase } = require('./src/models');
const { User, Product, ProductStock } = require('./src/models');

async function addEnhancedProducts() {
  try {
    console.log('🔄 Connecting to database...');
    await testConnection();
    await syncDatabase();

    console.log('📦 Adding enhanced products to catalog...');

    // Telegram Accounts
    const telegramAccounts = [
      {
        name: '✉️ Telegram Premium Account',
        description: 'Telegram аккаунт с Premium подпиской, увеличенные лимиты, эксклюзивные стикеры.',
        category: 'telegram_accounts',
        price: 29.99,
        stock_quantity: 100,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 5
      },
      {
        name: '📱 Telegram Aged Account (6+ months)',
        description: 'Выдержанный Telegram аккаунт, возраст 6+ месяцев, с историей активности.',
        category: 'telegram_accounts',
        price: 15.99,
        stock_quantity: 150,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 10
      },
      {
        name: '🔰 Telegram Business Account',
        description: 'Telegram аккаунт для бизнеса с настроенным профилем и готовностью к работе.',
        category: 'telegram_accounts',
        price: 39.99,
        stock_quantity: 50,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 3
      },
      {
        name: '👤 Telegram Fresh Account',
        description: 'Новый Telegram аккаунт, готовый к использованию, безопасная регистрация.',
        category: 'telegram_accounts',
        price: 8.99,
        stock_quantity: 500,
        currency: 'USD',
        is_active: true,
        auto_delivery: true,
        min_order_quantity: 1,
        max_order_quantity: 20
      }
    ];

    // Enhanced Instagram Boosting (Custom Quantities)
    const instagramBoosting = [
      {
        name: '👥 Instagram Подписчики (от 10 до 20,000)',
        description: 'Качественные подписчики Instagram. Выберите любое количество от 10 до 20,000. Живые аккаунты, постепенная накрутка.',
        category: 'instagram_boost',
        price: 0.01, // Base price per follower
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 20000
      },
      {
        name: '❤️ Instagram Лайки на посты (от 10 до 20,000)',
        description: 'Лайки для постов Instagram. Любое количество от 10 до 20,000. Быстрая доставка, безопасно.',
        category: 'instagram_boost',
        price: 0.002, // Base price per like
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 20000
      },
      {
        name: '👀 Instagram Просмотры видео (от 100 до 20,000)',
        description: 'Просмотры видео Instagram. От 100 до 20,000 просмотров. Увеличение охвата, органический вид.',
        category: 'instagram_boost',
        price: 0.0005, // Base price per view
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 100,
        max_order_quantity: 20000
      },
      {
        name: '📱 Instagram Лайки Stories (от 10 до 5,000)',
        description: 'Лайки на Stories Instagram. От 10 до 5,000 лайков. Увеличение активности в Stories.',
        category: 'instagram_boost',
        price: 0.003, // Base price per story like
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 5000
      },
      {
        name: '💾 Instagram Сохранения (от 10 до 10,000)',
        description: 'Сохранения постов Instagram. От 10 до 10,000 сохранений. Важный фактор алгоритма.',
        category: 'instagram_boost',
        price: 0.008, // Base price per save
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 10000
      }
    ];

    // Enhanced TikTok Boosting
    const tiktokBoosting = [
      {
        name: '👥 TikTok Подписчики (от 10 до 20,000)',
        description: 'Подписчики TikTok от живых аккаунтов. От 10 до 20,000 подписчиков. Высокое качество, активные пользователи.',
        category: 'tiktok_boost',
        price: 0.008, // Base price per follower
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 20000
      },
      {
        name: '❤️ TikTok Лайки (от 10 до 20,000)',
        description: 'Лайки на видео TikTok. От 10 до 20,000 лайков. Быстрая накрутка, попадание в рекомендации.',
        category: 'tiktok_boost',
        price: 0.0015, // Base price per like
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 20000
      },
      {
        name: '👀 TikTok Просмотры (от 100 до 20,000)',
        description: 'Просмотры видео TikTok. От 100 до 20,000 просмотров. Алгоритм TikTok, попадание в FYP.',
        category: 'tiktok_boost',
        price: 0.0003, // Base price per view
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 100,
        max_order_quantity: 20000
      },
      {
        name: '🔄 TikTok Репосты (от 10 до 5,000)',
        description: 'Репосты видео TikTok. От 10 до 5,000 репостов. Увеличение вирусности контента.',
        category: 'tiktok_boost',
        price: 0.015, // Base price per share
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 5000
      }
    ];

    // Enhanced Telegram Boosting
    const telegramBoosting = [
      {
        name: '👥 Telegram Подписчики канала (от 10 до 20,000)',
        description: 'Подписчики Telegram канала. От 10 до 20,000 участников. Живые аккаунты, активные пользователи.',
        category: 'telegram_boost',
        price: 0.015, // Base price per member
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 20000
      },
      {
        name: '👀 Telegram Просмотры постов (от 100 до 20,000)',
        description: 'Просмотры постов Telegram канала. От 100 до 20,000 просмотров. Увеличение охвата канала.',
        category: 'telegram_boost',
        price: 0.0008, // Base price per view
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 100,
        max_order_quantity: 20000
      },
      {
        name: '😍 Telegram Реакции на посты (от 10 до 10,000)',
        description: 'Реакции на посты Telegram. От 10 до 10,000 реакций. Разнообразные эмодзи, высокая активность.',
        category: 'telegram_boost',
        price: 0.004, // Base price per reaction
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 10000
      },
      {
        name: '📱 Telegram Просмотры Stories (от 50 до 10,000)',
        description: 'Просмотры Stories Telegram. От 50 до 10,000 просмотров. Увеличение активности в Stories.',
        category: 'telegram_boost',
        price: 0.002, // Base price per story view
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 50,
        max_order_quantity: 10000
      },
      {
        name: '❤️ Telegram Реакции Stories (от 10 до 5,000)',
        description: 'Реакции на Stories Telegram. От 10 до 5,000 реакций. Активность в Stories, вовлеченность.',
        category: 'telegram_boost',
        price: 0.005, // Base price per story reaction
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 5000
      }
    ];

    // YouTube Boosting
    const youtubeBoosting = [
      {
        name: '👥 YouTube Подписчики (от 50 до 10,000)',
        description: 'Подписчики YouTube канала. От 50 до 10,000 подписчиков. Качественные аккаунты, медленная накрутка.',
        category: 'youtube_boost',
        price: 0.05, // Base price per subscriber
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 50,
        max_order_quantity: 10000
      },
      {
        name: '👍 YouTube Лайки (от 10 до 20,000)',
        description: 'Лайки на YouTube видео. От 10 до 20,000 лайков. Повышение рейтинга в поиске YouTube.',
        category: 'youtube_boost',
        price: 0.008, // Base price per like
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 10,
        max_order_quantity: 20000
      },
      {
        name: '👀 YouTube Просмотры (от 100 до 20,000)',
        description: 'Просмотры YouTube видео. От 100 до 20,000 просмотров. Увеличение популярности канала.',
        category: 'youtube_boost',
        price: 0.001, // Base price per view
        stock_quantity: 999999,
        currency: 'USD',
        is_active: true,
        auto_delivery: false,
        min_order_quantity: 100,
        max_order_quantity: 20000
      }
    ];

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

    // Add all enhanced products
    const allProducts = [
      ...telegramAccounts,
      ...instagramBoosting,
      ...tiktokBoosting,
      ...telegramBoosting,
      ...youtubeBoosting
    ];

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

    console.log('🎉 Enhanced products added successfully!');
    console.log(`📊 Total enhanced products added: ${allProducts.length}`);
    console.log('');
    console.log('🛍️ Enhanced categories added:');
    console.log('  ✉️ Telegram Accounts (4 types)');
    console.log('  📸 Instagram Custom Boosting (5 services)');
    console.log('  🎵 TikTok Custom Boosting (4 services)');
    console.log('  ✉️ Telegram Custom Boosting (5 services)');
    console.log('  📺 YouTube Custom Boosting (3 services)');
    console.log('');
    console.log('🌟 Features:');
    console.log('  • Custom quantities from 10 to 20,000');
    console.log('  • Automatic bulk discounts');
    console.log('  • Stories and posts boosting');
    console.log('  • Telegram accounts ready for business');

  } catch (error) {
    console.error('❌ Failed to add enhanced products:', error);
  } finally {
    process.exit(0);
  }
}

// Run the script
addEnhancedProducts();