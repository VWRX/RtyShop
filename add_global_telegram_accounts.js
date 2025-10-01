const { testConnection, syncDatabase } = require('./src/models');
const { User, Product, ProductStock } = require('./src/models');

async function addGlobalTelegramAccounts() {
  try {
    console.log('🔄 Connecting to database...');
    await testConnection();
    await syncDatabase();

    console.log('📦 Adding global Telegram accounts...');

    // Global Telegram Accounts by Country
    const telegramAccountsByCountry = [
      // Premium Countries (Higher Prices)
      {
        name: '🇺🇸 USA Telegram Account',
        description: 'Качественный Telegram аккаунт США. Полная верификация, готов к работе.',
        category: 'telegram_accounts',
        price: 2850, // 30 USD * 95 = 2850 RUB
        stock_quantity: 200,
        currency: 'RUB',
        country: 'USA'
      },
      {
        name: '🇬🇧 UK Telegram Account', 
        description: 'Telegram аккаунт Великобритании. Высокое качество, стабильная работа.',
        category: 'telegram_accounts',
        price: 2565, // 27 USD * 95
        stock_quantity: 150,
        currency: 'RUB',
        country: 'United Kingdom'
      },
      {
        name: '🇩🇪 Germany Telegram Account',
        description: 'Немецкий Telegram аккаунт. Европейская юрисдикция, надежность.',
        category: 'telegram_accounts', 
        price: 2375, // 25 USD * 95
        stock_quantity: 180,
        currency: 'RUB',
        country: 'Germany'
      },
      {
        name: '🇫🇷 France Telegram Account',
        description: 'Французский Telegram аккаунт. Стабильная работа в Европе.',
        category: 'telegram_accounts',
        price: 2280, // 24 USD * 95
        stock_quantity: 120,
        currency: 'RUB',
        country: 'France'
      },
      {
        name: '🇨🇦 Canada Telegram Account',
        description: 'Канадский Telegram аккаунт. Североамериканская юрисдикция.',
        category: 'telegram_accounts',
        price: 2185, // 23 USD * 95
        stock_quantity: 100,
        currency: 'RUB',
        country: 'Canada'
      },
      {
        name: '🇦🇺 Australia Telegram Account',
        description: 'Австралийский Telegram аккаунт. Океанический регион.',
        category: 'telegram_accounts',
        price: 2090, // 22 USD * 95
        stock_quantity: 80,
        currency: 'RUB',
        country: 'Australia'
      },

      // European Countries
      {
        name: '🇮🇹 Italy Telegram Account',
        description: 'Итальянский Telegram аккаунт. Европейский союз.',
        category: 'telegram_accounts',
        price: 1995, // 21 USD * 95
        stock_quantity: 150,
        currency: 'RUB',
        country: 'Italy'
      },
      {
        name: '🇪🇸 Spain Telegram Account',
        description: 'Испанский Telegram аккаунт. Доступ к испаноязычной аудитории.',
        category: 'telegram_accounts',
        price: 1900, // 20 USD * 95
        stock_quantity: 140,
        currency: 'RUB',
        country: 'Spain'
      },
      {
        name: '🇳🇱 Netherlands Telegram Account',
        description: 'Голландский Telegram аккаунт. Стабильная европейская работа.',
        category: 'telegram_accounts',
        price: 1805, // 19 USD * 95
        stock_quantity: 90,
        currency: 'RUB',
        country: 'Netherlands'
      },
      {
        name: '🇸🇪 Sweden Telegram Account',
        description: 'Шведский Telegram аккаунт. Скандинавское качество.',
        category: 'telegram_accounts',
        price: 1710, // 18 USD * 95
        stock_quantity: 70,
        currency: 'RUB',
        country: 'Sweden'
      },
      {
        name: '🇨🇭 Switzerland Telegram Account',
        description: 'Швейцарский Telegram аккаунт. Премиум качество и надежность.',
        category: 'telegram_accounts',
        price: 3325, // 35 USD * 95
        stock_quantity: 50,
        currency: 'RUB',
        country: 'Switzerland'
      },

      // Eastern Europe & CIS
      {
        name: '🇷🇺 Russia Telegram Account',
        description: 'Российский Telegram аккаунт. Полная совместимость, быстрая работа.',
        category: 'telegram_accounts',
        price: 855, // 9 USD * 95
        stock_quantity: 500,
        currency: 'RUB',
        country: 'Russia'
      },
      {
        name: '🇺🇦 Ukraine Telegram Account',
        description: 'Украинский Telegram аккаунт. Восточноевропейский регион.',
        category: 'telegram_accounts',
        price: 950, // 10 USD * 95
        stock_quantity: 300,
        currency: 'RUB',
        country: 'Ukraine'
      },
      {
        name: '🇵🇱 Poland Telegram Account',
        description: 'Польский Telegram аккаунт. Центральная Европа.',
        category: 'telegram_accounts',
        price: 1330, // 14 USD * 95
        stock_quantity: 200,
        currency: 'RUB',
        country: 'Poland'
      },
      {
        name: '🇨🇿 Czech Republic Telegram Account',
        description: 'Чешский Telegram аккаунт. Центральная Европа, стабильность.',
        category: 'telegram_accounts',
        price: 1235, // 13 USD * 95
        stock_quantity: 120,
        currency: 'RUB',
        country: 'Czech Republic'
      },

      // Asian Countries
      {
        name: '🇯🇵 Japan Telegram Account',
        description: 'Японский Telegram аккаунт. Азиатско-Тихоокеанский регион.',
        category: 'telegram_accounts',
        price: 2470, // 26 USD * 95
        stock_quantity: 100,
        currency: 'RUB',  
        country: 'Japan'
      },
      {
        name: '🇰🇷 South Korea Telegram Account',
        description: 'Южнокорейский Telegram аккаунт. Развитые технологии.',
        category: 'telegram_accounts',
        price: 2185, // 23 USD * 95
        stock_quantity: 80,
        currency: 'RUB',
        country: 'South Korea'
      },
      {
        name: '🇸🇬 Singapore Telegram Account',
        description: 'Сингапурский Telegram аккаунт. Азиатский финансовый центр.',
        category: 'telegram_accounts',
        price: 2375, // 25 USD * 95
        stock_quantity: 60,
        currency: 'RUB',
        country: 'Singapore'
      },
      {
        name: '🇮🇳 India Telegram Account',
        description: 'Индийский Telegram аккаунт. Большая аудитория, доступные цены.',
        category: 'telegram_accounts',
        price: 665, // 7 USD * 95
        stock_quantity: 400,
        currency: 'RUB',
        country: 'India'
      },
      {
        name: '🇹🇭 Thailand Telegram Account',
        description: 'Тайский Telegram аккаунт. Юго-Восточная Азия.',
        category: 'telegram_accounts',
        price: 950, // 10 USD * 95
        stock_quantity: 150,
        currency: 'RUB',
        country: 'Thailand'
      },
      {
        name: '🇻🇳 Vietnam Telegram Account',
        description: 'Вьетнамский Telegram аккаунт. Растущий рынок Азии.',
        category: 'telegram_accounts',
        price: 760, // 8 USD * 95
        stock_quantity: 200,
        currency: 'RUB',
        country: 'Vietnam'
      },

      // Middle East & Africa
      {
        name: '🇹🇷 Turkey Telegram Account',
        description: 'Турецкий Telegram аккаунт. Мост между Европой и Азией.',
        category: 'telegram_accounts',
        price: 1140, // 12 USD * 95
        stock_quantity: 250,
        currency: 'RUB',
        country: 'Turkey'
      },
      {
        name: '🇦🇪 UAE Telegram Account',
        description: 'Эмиратский Telegram аккаунт. Ближневосточный бизнес-центр.',
        category: 'telegram_accounts',
        price: 1995, // 21 USD * 95
        stock_quantity: 100,
        currency: 'RUB',
        country: 'UAE'
      },
      {
        name: '🇿🇦 South Africa Telegram Account',
        description: 'Южноафриканский Telegram аккаунт. Африканский континент.',
        category: 'telegram_accounts',
        price: 1045, // 11 USD * 95
        stock_quantity: 120,
        currency: 'RUB',
        country: 'South Africa'
      },

      // Latin America
      {
        name: '🇧🇷 Brazil Telegram Account',
        description: 'Бразильский Telegram аккаунт. Крупнейший рынок Латинской Америки.',
        category: 'telegram_accounts',
        price: 1330, // 14 USD * 95
        stock_quantity: 300,
        currency: 'RUB',
        country: 'Brazil'
      },
      {
        name: '🇦🇷 Argentina Telegram Account',
        description: 'Аргентинский Telegram аккаунт. Южная Америка.',
        category: 'telegram_accounts',
        price: 1140, // 12 USD * 95
        stock_quantity: 180,
        currency: 'RUB',
        country: 'Argentina'
      },
      {
        name: '🇲🇽 Mexico Telegram Account',
        description: 'Мексиканский Telegram аккаунт. Доступ к латиноамериканской аудитории.',
        category: 'telegram_accounts',
        price: 1235, // 13 USD * 95
        stock_quantity: 200,
        currency: 'RUB',
        country: 'Mexico'
      },

      // Special Premium Accounts
      {
        name: '⭐ Telegram Premium Global Account',
        description: 'Премиум Telegram аккаунт с Premium подпиской на 12 месяцев. Любая страна на выбор.',
        category: 'telegram_accounts',
        price: 4750, // 50 USD * 95
        stock_quantity: 30,
        currency: 'RUB',
        country: 'Global'
      },
      {
        name: '🔰 Telegram Business Suite',
        description: 'Бизнес пакет: аккаунт + Premium + настройка. Полное решение для бизнеса.',
        category: 'telegram_accounts',
        price: 7125, // 75 USD * 95
        stock_quantity: 20,
        currency: 'RUB',
        country: 'Global'
      },
      {
        name: '⏰ Telegram Aged Account (1+ Year)',
        description: 'Выдержанный Telegram аккаунт возрастом более года. Максимальное доверие.',
        category: 'telegram_accounts',
        price: 3800, // 40 USD * 95
        stock_quantity: 50,
        currency: 'RUB',
        country: 'Mixed'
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

    // Add all Telegram accounts
    for (const accountData of telegramAccountsByCountry) {
      try {
        const product = await Product.create({
          ...accountData,
          is_active: true,
          auto_delivery: true,
          min_order_quantity: 1,
          max_order_quantity: 10,
          created_by: adminUser.id
        });
        console.log(`✅ Added: ${product.name} - ${product.price}₽`);
      } catch (error) {
        console.log(`❌ Failed to add account: ${accountData.name} - ${error.message}`);
      }
    }

    console.log('🎉 Global Telegram accounts added successfully!');
    console.log(`📊 Total accounts added: ${telegramAccountsByCountry.length}`);
    console.log('');
    console.log('🌍 Countries available:');
    console.log('  🇺🇸 USA, 🇬🇧 UK, 🇩🇪 Germany, 🇫🇷 France, 🇨🇦 Canada');
    console.log('  🇦🇺 Australia, 🇮🇹 Italy, 🇪🇸 Spain, 🇳🇱 Netherlands');
    console.log('  🇸🇪 Sweden, 🇨🇭 Switzerland, 🇷🇺 Russia, 🇺🇦 Ukraine');
    console.log('  🇵🇱 Poland, 🇨🇿 Czech Republic, 🇯🇵 Japan, 🇰🇷 South Korea');
    console.log('  🇸🇬 Singapore, 🇮🇳 India, 🇹🇭 Thailand, 🇻🇳 Vietnam');
    console.log('  🇹🇷 Turkey, 🇦🇪 UAE, 🇿🇦 South Africa, 🇧🇷 Brazil');
    console.log('  🇦🇷 Argentina, 🇲🇽 Mexico + Premium Global Options');
    console.log('');
    console.log('💰 Price range: 665₽ - 7125₽');
    console.log('🎯 All prices in Russian Rubles');

  } catch (error) {
    console.error('❌ Failed to add global Telegram accounts:', error);
  } finally {
    process.exit(0);
  }
}

// Run the script
addGlobalTelegramAccounts();