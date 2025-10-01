const { Markup } = require('telegraf');

class Keyboards {
  // Main menu keyboard
  static mainMenu(isAdmin = false) {
    const buttons = [
      [Markup.button.callback('🛍️ Каталог', 'catalog')],
      [
        Markup.button.callback('🛒 Корзина', 'cart'),
        Markup.button.callback('💰 Баланс', 'balance')
      ],
      [
        Markup.button.callback('👤 Профиль', 'profile'),
        Markup.button.callback('👥 Рефералы', 'referrals')
      ],
      [
        Markup.button.callback('📋 Заказы', 'orders'),
        Markup.button.callback('⚙️ Настройки', 'settings')
      ],
      [
        Markup.button.callback('ℹ️ Помощь', 'help')
      ]
    ];

    if (isAdmin) {
      buttons.push([Markup.button.callback('🔧 Админ Панель', 'admin')]);
    }

    return Markup.inlineKeyboard(buttons);
  }

  // Shop categories keyboard
  static shopCategories() {
    return Markup.inlineKeyboard([
      // Popular Social Media Accounts
      [Markup.button.callback('🔥 Популярные соц.сети', 'category_popular_social')],
      
      // Telegram Stars Section
      [Markup.button.callback('⭐ Telegram Stars', 'category_telegram_stars')],
      
      // Social Media Boosting Services
      [Markup.button.callback('📈 Накрутка соц.сетей', 'category_social_boosting')],
      
      // Separator line
      [Markup.button.callback('━━━━ Аккаунты ━━━━', 'separator_accounts')],
      
      // Phone Numbers
      [Markup.button.callback('📱 Номера телефонов', 'category_phone_numbers')],
      
      // Social Media Accounts
      [Markup.button.callback('📸 Instagram аккаунты', 'category_instagram_accounts')],
      [
        Markup.button.callback('💬 WhatsApp', 'category_whatsapp_accounts'),
        Markup.button.callback('🔍 Google', 'category_google_accounts')
      ],
      [
        Markup.button.callback('📘 Facebook', 'category_facebook_accounts'),
        Markup.button.callback('🐦 Twitter/X', 'category_twitter_accounts')
      ],
      [
        Markup.button.callback('💼 LinkedIn', 'category_linkedin_accounts'),
        Markup.button.callback('🎵 TikTok', 'category_tiktok_accounts')
      ],
      [
        Markup.button.callback('📺 YouTube', 'category_youtube_accounts'),
        Markup.button.callback('🎮 Discord', 'category_discord_accounts')
      ],
      [
        Markup.button.callback('✉️ Telegram', 'category_telegram_accounts'),
        Markup.button.callback('📌 Pinterest', 'category_pinterest_accounts')
      ],
      [
        Markup.button.callback('📱 Snapchat', 'category_snapchat_accounts'),
        Markup.button.callback('🔗 VK', 'category_vk_accounts')
      ],
      
      // Other Services
      [Markup.button.callback('🔄 Другие услуги', 'category_other')],
      [Markup.button.callback('🔙 Назад в меню', 'main_menu')]
    ]);
  }

  // Profile menu keyboard
  static profileMenu() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('📜 История покупок', 'purchase_history')],
      [Markup.button.callback('🔙 Назад', 'main_menu')]
    ]);
  }

  // Product list keyboard
  static productList(products, page = 1, category = null) {
    const buttons = [];
    
    products.forEach(product => {
      buttons.push([
        Markup.button.callback(
          `${product.name} - $${product.price}`,
          `product_${product.id}`
        )
      ]);
    });

    // Pagination buttons
    const navButtons = [];
    if (page > 1) {
      navButtons.push(
        Markup.button.callback('⬅️ Prev', `page_${category}_${page - 1}`)
      );
    }
    navButtons.push(
      Markup.button.callback('➡️ Next', `page_${category}_${page + 1}`)
    );
    
    if (navButtons.length > 0) {
      buttons.push(navButtons);
    }

    buttons.push([
      Markup.button.callback('🔙 Categories', 'shop'),
      Markup.button.callback('🏠 Main Menu', 'main_menu')
    ]);

    return Markup.inlineKeyboard(buttons);
  }

  // Product details keyboard
  static productDetails(productId, inCart = false, hasEnoughBalance = true) {
    const buttons = [
      [
        Markup.button.callback('➖', `qty_down_${productId}`),
        Markup.button.callback('1', `qty_${productId}`),
        Markup.button.callback('➕', `qty_up_${productId}`)
      ]
    ];

    if (inCart) {
      buttons.push([
        Markup.button.callback('🗑️ Удалить из корзины', `remove_cart_${productId}`)
      ]);
    } else {
      if (hasEnoughBalance) {
        buttons.push([
          Markup.button.callback('🛒 Добавить в корзину', `add_cart_${productId}`),
          Markup.button.callback('💳 Купить сейчас', `buy_now_${productId}`)
        ]);
      } else {
        buttons.push([
          Markup.button.callback('🛒 Добавить в корзину', `add_cart_${productId}`),
          Markup.button.callback('❌ Недостаточно средств', `insufficient_funds`)
        ]);
      }
    }

    buttons.push([
      Markup.button.callback('🔙 Назад', 'catalog'),
      Markup.button.callback('🛒 Корзина', 'cart')
    ]);

    return Markup.inlineKeyboard(buttons);
  }

  // Cart keyboard
  static cart(hasItems = false) {
    const buttons = [];

    if (hasItems) {
      buttons.push([
        Markup.button.callback('💳 Checkout', 'checkout'),
        Markup.button.callback('🗑️ Clear Cart', 'clear_cart')
      ]);
    }

    buttons.push([
      Markup.button.callback('🛍️ Continue Shopping', 'shop'),
      Markup.button.callback('🏠 Main Menu', 'main_menu')
    ]);

    return Markup.inlineKeyboard(buttons);
  }

  // Payment methods keyboard
  static paymentMethods(amount) {
    return Markup.inlineKeyboard([
      [Markup.button.callback('💰 Use Balance', 'pay_balance')],
      [Markup.button.callback('🤖 CryptoBot (BTC/ETH/USDT)', 'pay_cryptobot')],
      [Markup.button.callback('₿ Bitcoin (BTC)', 'pay_bitcoin')],
      [Markup.button.callback('⚪ Ethereum (ETH)', 'pay_ethereum')],
      [Markup.button.callback('💎 USDT (TRC20)', 'pay_usdt')],
      [Markup.button.callback('🔙 Back to Cart', 'cart')]
    ]);
  }

  // Balance menu keyboard
  static balanceMenu() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('💳 Deposit', 'deposit')],
      [Markup.button.callback('💸 Withdraw', 'withdraw')],
      [Markup.button.callback('📊 Transaction History', 'transactions')],
      [Markup.button.callback('🔙 Main Menu', 'main_menu')]
    ]);
  }

  // Deposit methods keyboard
  static depositMethods() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🤖 CryptoBot (Быстро)', 'deposit_cryptobot')],
      [Markup.button.callback('₿ Bitcoin (BTC)', 'deposit_bitcoin')],
      [Markup.button.callback('⚪ Ethereum (ETH)', 'deposit_ethereum')],
      [Markup.button.callback('💎 USDT (TRC20)', 'deposit_usdt')],
      [Markup.button.callback('🔙 Back', 'balance')]
    ]);
  }

  // Admin panel keyboard
  static adminPanel() {
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('📦 Упр. товарами', 'admin_products'),
        Markup.button.callback('👥 Упр. пользователями', 'admin_users')
      ],
      [
        Markup.button.callback('📊 Статистика', 'admin_stats'),
        Markup.button.callback('📋 Заказы', 'admin_orders')
      ],
      [
        Markup.button.callback('💰 Транзакции', 'admin_transactions'),
        Markup.button.callback('📢 Рассылка', 'admin_broadcast')
      ],
      [
        Markup.button.callback('➕ Добавить товар', 'admin_add_product'),
        Markup.button.callback('📂 Добавить категорию', 'admin_add_category')
      ],
      [
        Markup.button.callback('👑 Назначить админа', 'admin_promote_user'),
        Markup.button.callback('⚙️ Настройки', 'admin_settings')
      ],
      [
        Markup.button.callback('🔙 Главное меню', 'main_menu')
      ]
    ]);
  }

  // Settings keyboard
  static settings() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🌐 Language', 'settings_language')],
      [Markup.button.callback('💱 Currency', 'settings_currency')],
      [Markup.button.callback('🔔 Notifications', 'settings_notifications')],
      [Markup.button.callback('📱 Contact Support', 'contact_support')],
      [Markup.button.callback('🔙 Main Menu', 'main_menu')]
    ]);
  }

  // Currency selection keyboard
  static currencySelection() {
    return Markup.inlineKeyboard([
      // Popular currencies
      [Markup.button.callback('🇺🇸 USD ($)', 'currency_USD')],
      [Markup.button.callback('🇪🇺 EUR (€)', 'currency_EUR')],
      [Markup.button.callback('🇷🇺 RUB (₽)', 'currency_RUB')],
      [Markup.button.callback('🇺🇦 UAH (₴)', 'currency_UAH')],
      [Markup.button.callback('🇰🇿 KZT (₸)', 'currency_KZT')],
      [Markup.button.callback('🇧🇾 BYN (Br)', 'currency_BYN')],
      [Markup.button.callback('🇬🇧 GBP (£)', 'currency_GBP')],
      [Markup.button.callback('🇨🇦 CAD (C$)', 'currency_CAD')],
      [Markup.button.callback('🇦🇺 AUD (A$)', 'currency_AUD')],
      [Markup.button.callback('🇯🇵 JPY (¥)', 'currency_JPY')],
      [Markup.button.callback('🇨🇳 CNY (¥)', 'currency_CNY')],
      [Markup.button.callback('🇮🇳 INR (₹)', 'currency_INR')],
      // Regional sections
      [Markup.button.callback('🌍 Европа', 'currencies_europe')],
      [Markup.button.callback('🌎 Америка', 'currencies_americas')],
      [Markup.button.callback('🌏 Азия', 'currencies_asia')],
      [Markup.button.callback('🌍 Африка', 'currencies_africa')],
      [Markup.button.callback('🌊 Океания', 'currencies_oceania')],
      [Markup.button.callback('₿ Криптовалюты', 'currencies_crypto')],
      [Markup.button.callback('🔙 Back', 'settings')]
    ]);
  }

  // Regional currency keyboards
  static europeCurrencies() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🇪🇺 EUR (€)', 'currency_EUR')],
      [Markup.button.callback('🇬🇧 GBP (£)', 'currency_GBP')],
      [Markup.button.callback('🇨🇭 CHF', 'currency_CHF')],
      [Markup.button.callback('🇵🇱 PLN (zł)', 'currency_PLN')],
      [Markup.button.callback('🇨🇿 CZK (Kč)', 'currency_CZK')],
      [Markup.button.callback('🇭🇺 HUF (Ft)', 'currency_HUF')],
      [Markup.button.callback('🇸🇪 SEK (kr)', 'currency_SEK')],
      [Markup.button.callback('🇳🇴 NOK (kr)', 'currency_NOK')],
      [Markup.button.callback('🇩🇰 DKK (kr)', 'currency_DKK')],
      [Markup.button.callback('🇹🇷 TRY (₺)', 'currency_TRY')],
      [Markup.button.callback('🇷🇺 RUB (₽)', 'currency_RUB')],
      [Markup.button.callback('🇺🇦 UAH (₴)', 'currency_UAH')],
      [Markup.button.callback('🇧🇾 BYN (Br)', 'currency_BYN')],
      [Markup.button.callback('🔙 Back', 'settings_currency')]
    ]);
  }

  static americasCurrencies() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🇺🇸 USD ($)', 'currency_USD')],
      [Markup.button.callback('🇨🇦 CAD (C$)', 'currency_CAD')],
      [Markup.button.callback('🇧🇷 BRL (R$)', 'currency_BRL')],
      [Markup.button.callback('🇲🇽 MXN ($)', 'currency_MXN')],
      [Markup.button.callback('🇦🇷 ARS ($)', 'currency_ARS')],
      [Markup.button.callback('🇨🇱 CLP ($)', 'currency_CLP')],
      [Markup.button.callback('🇨🇴 COP ($)', 'currency_COP')],
      [Markup.button.callback('🇵🇪 PEN (S/)', 'currency_PEN')],
      [Markup.button.callback('🇺🇾 UYU ($U)', 'currency_UYU')],
      [Markup.button.callback('🔙 Back', 'settings_currency')]
    ]);
  }

  static asiaCurrencies() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🇯🇵 JPY (¥)', 'currency_JPY')],
      [Markup.button.callback('🇨🇳 CNY (¥)', 'currency_CNY')],
      [Markup.button.callback('🇰🇷 KRW (₩)', 'currency_KRW')],
      [Markup.button.callback('🇮🇳 INR (₹)', 'currency_INR')],
      [Markup.button.callback('🇹🇭 THB (฿)', 'currency_THB')],
      [Markup.button.callback('🇻🇳 VND (₫)', 'currency_VND')],
      [Markup.button.callback('🇲🇾 MYR (RM)', 'currency_MYR')],
      [Markup.button.callback('🇸🇬 SGD ($)', 'currency_SGD')],
      [Markup.button.callback('🇮🇩 IDR (Rp)', 'currency_IDR')],
      [Markup.button.callback('🇵🇭 PHP (₱)', 'currency_PHP')],
      [Markup.button.callback('🇭🇰 HKD ($)', 'currency_HKD')],
      [Markup.button.callback('🇹🇼 TWD (NT$)', 'currency_TWD')],
      [Markup.button.callback('🇰🇿 KZT (₸)', 'currency_KZT')],
      [Markup.button.callback('🔙 Back', 'settings_currency')]
    ]);
  }

  static africaCurrencies() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🇿🇦 ZAR (R)', 'currency_ZAR')],
      [Markup.button.callback('🇳🇬 NGN (₦)', 'currency_NGN')],
      [Markup.button.callback('🇰🇪 KES (KSh)', 'currency_KES')],
      [Markup.button.callback('🇬🇭 GHS (₵)', 'currency_GHS')],
      [Markup.button.callback('🇺🇬 UGX (USh)', 'currency_UGX')],
      [Markup.button.callback('🇪🇹 ETB (Br)', 'currency_ETB')],
      [Markup.button.callback('🇪🇬 EGP (ج.م)', 'currency_EGP')],
      [Markup.button.callback('🇲🇦 MAD (د.م.)', 'currency_MAD')],
      [Markup.button.callback('🇩🇿 DZD (د.ج)', 'currency_DZD')],
      [Markup.button.callback('🇹🇳 TND (د.ت)', 'currency_TND')],
      [Markup.button.callback('🔙 Back', 'settings_currency')]
    ]);
  }

  static oceaniaCurrencies() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🇦🇺 AUD (A$)', 'currency_AUD')],
      [Markup.button.callback('🇳🇿 NZD ($)', 'currency_NZD')],
      [Markup.button.callback('🇫🇯 FJD ($)', 'currency_FJD')],
      [Markup.button.callback('🔙 Back', 'settings_currency')]
    ]);
  }

  static cryptoCurrencies() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('₿ BTC', 'currency_BTC')],
      [Markup.button.callback('⟠ ETH', 'currency_ETH')],
      [Markup.button.callback('₮ USDT', 'currency_USDT')],
      [Markup.button.callback('🔸 USDC', 'currency_USDC')],
      [Markup.button.callback('🟡 BNB', 'currency_BNB')],
      [Markup.button.callback('🔷 XRP', 'currency_XRP')],
      [Markup.button.callback('🔴 ADA', 'currency_ADA')],
      [Markup.button.callback('🟣 SOL', 'currency_SOL')],
      [Markup.button.callback('🐕 DOGE', 'currency_DOGE')],
      [Markup.button.callback('🔙 Back', 'settings_currency')]
    ]);
  }

  // Contact support keyboard
  static contactSupport() {
    return Markup.inlineKeyboard([
      [Markup.button.url('💬 Support Chat', 'https://t.me/RtySquad')],
      [Markup.button.callback('📋 FAQ', 'faq')],
      [Markup.button.callback('📝 Leave Feedback', 'feedback')],
      [Markup.button.callback('🚨 Report Issue', 'report_issue')],
      [Markup.button.callback('🔙 Back', 'settings')]
    ]);
  }

  // Important notifications keyboard
  static importantNotifications() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🔔 Включить все', 'notifications_all_on')],
      [Markup.button.callback('🔕 Отключить все', 'notifications_all_off')],
      [Markup.button.callback('💰 Уведомления о платежах', 'notifications_payments')],
      [Markup.button.callback('📦 Уведомления о заказах', 'notifications_orders')],
      [Markup.button.callback('🎁 Промо и акции', 'notifications_promos')],
      [Markup.button.callback('⚠️ Важные системные', 'notifications_system')],
      [Markup.button.callback('🔙 Back', 'settings')]
    ]);
  }

  // Confirmation keyboard
  static confirmation(action, data = '') {
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('✅ Yes', `confirm_${action}_${data}`),
        Markup.button.callback('❌ No', `cancel_${action}_${data}`)
      ]
    ]);
  }

  // Back button
  static backButton(action) {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🔙 Back', action)]
    ]);
  }

  // Order status keyboard
  static orderStatus(orderId, status) {
    const buttons = [];

    if (status === 'pending') {
      buttons.push([
        Markup.button.callback('💳 Pay Now', `pay_order_${orderId}`),
        Markup.button.callback('❌ Отменить заказ', `cancel_order_${orderId}`)
      ]);
    } else if (status === 'paid' || status === 'processing') {
      buttons.push([
        Markup.button.callback('❌ Отменить заказ', `cancel_order_${orderId}`)
      ]);
    }

    buttons.push([
      Markup.button.callback('🔄 Refresh', `order_${orderId}`),
      Markup.button.callback('🔙 Orders', 'orders')
    ]);

    return Markup.inlineKeyboard(buttons);
  }

  // Language selection keyboard
  static languageSelection() {
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('🇺🇸 English', 'lang_en'),
        Markup.button.callback('🇷🇺 Русский', 'lang_ru')
      ],
      [
        Markup.button.callback('🇪🇸 Español', 'lang_es'),
        Markup.button.callback('🇩🇪 Deutsch', 'lang_de')
      ],
      [Markup.button.callback('🔙 Back', 'settings')]
    ]);
  }

  // Popular Social Media keyboard
  static popularSocialCategories() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('📸 Instagram премиум', 'category_instagram_premium')],
      [Markup.button.callback('🎵 TikTok верифицированные', 'category_tiktok_verified')],
      [Markup.button.callback('🐦 Twitter/X с галочкой', 'category_twitter_verified')],
      [Markup.button.callback('📺 YouTube монетизация', 'category_youtube_monetized')],
      [Markup.button.callback('📘 Facebook бизнес', 'category_facebook_business')],
      [Markup.button.callback('💼 LinkedIn профи', 'category_linkedin_premium')],
      [Markup.button.callback('🔙 Назад к каталогу', 'catalog')]
    ]);
  }

  // Telegram Stars packages keyboard
  static telegramStarsPackages() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('⭐ 50 Stars - 2₽', 'product_telegram_stars_50')],
      [Markup.button.callback('⭐ 100 Stars - 4₽', 'product_telegram_stars_100')],
      [Markup.button.callback('⭐ 250 Stars - 9₽', 'product_telegram_stars_250')],
      [Markup.button.callback('⭐ 500 Stars - 18₽', 'product_telegram_stars_500')],
      [Markup.button.callback('⭐ 1000 Stars - 35₽', 'product_telegram_stars_1000')],
      [Markup.button.callback('⭐ 2500 Stars - 85₽', 'product_telegram_stars_2500')],
      [Markup.button.callback('⭐ 5000 Stars - 170₽', 'product_telegram_stars_5000')],
      [Markup.button.callback('🔙 Назад к каталогу', 'catalog')]
    ]);
  }

  // Social Media Boosting services keyboard
  static socialBoostingCategories() {
    return Markup.inlineKeyboard([
      // Instagram Boosting
      [Markup.button.callback('📸 Instagram накрутка', 'category_instagram_boost')],
      
      // TikTok Boosting
      [Markup.button.callback('🎵 TikTok накрутка', 'category_tiktok_boost')],
      
      // YouTube Boosting
      [Markup.button.callback('📺 YouTube накрутка', 'category_youtube_boost')],
      
      // Twitter/X Boosting
      [Markup.button.callback('🐦 Twitter/X накрутка', 'category_twitter_boost')],
      
      // Facebook Boosting
      [Markup.button.callback('📘 Facebook накрутка', 'category_facebook_boost')],
      
      // Telegram Boosting
      [Markup.button.callback('✉️ Telegram накрутка', 'category_telegram_boost')],
      
      // VK Boosting
      [Markup.button.callback('🔗 VK накрутка', 'category_vk_boost')],
      
      // Twitch Boosting
      [Markup.button.callback('📺 Twitch накрутка', 'category_twitch_boost')],
      
      [Markup.button.callback('🔙 Назад к каталогу', 'catalog')]
    ]);
  }

  // Enhanced Instagram Boosting Services
  static instagramBoostingServices() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('👥 Подписчики (от 10)', 'boost_instagram_followers')],
      [Markup.button.callback('❤️ Лайки на посты', 'boost_instagram_likes')],
      [Markup.button.callback('👀 Просмотры видео', 'boost_instagram_views')],
      [Markup.button.callback('💬 Комментарии', 'boost_instagram_comments')],
      [Markup.button.callback('📱 Лайки на Stories', 'boost_instagram_story_likes')],
      [Markup.button.callback('👀 Просмотры Stories', 'boost_instagram_story_views')],
      [Markup.button.callback('💾 Сохранения', 'boost_instagram_saves')],
      [Markup.button.callback('🔄 Репосты', 'boost_instagram_shares')],
      [Markup.button.callback('🔙 Назад', 'category_social_boosting')]
    ]);
  }

  // Enhanced TikTok Boosting Services
  static tiktokBoostingServices() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('👥 Подписчики (от 10)', 'boost_tiktok_followers')],
      [Markup.button.callback('❤️ Лайки на видео', 'boost_tiktok_likes')],
      [Markup.button.callback('👀 Просмотры видео', 'boost_tiktok_views')],
      [Markup.button.callback('💬 Комментарии', 'boost_tiktok_comments')],
      [Markup.button.callback('🔄 Репосты', 'boost_tiktok_shares')],
      [Markup.button.callback('💾 Сохранения', 'boost_tiktok_saves')],
      [Markup.button.callback('🔙 Назад', 'category_social_boosting')]
    ]);
  }

  // Enhanced Telegram Boosting Services
  static telegramBoostingServices() {
    return Markup.inlineKeyboard([
      [Markup.button.callback('👥 Подписчики канала', 'boost_telegram_members')],
      [Markup.button.callback('👀 Просмотры постов', 'boost_telegram_views')],
      [Markup.button.callback('😍 Реакции на посты', 'boost_telegram_reactions')],
      [Markup.button.callback('📱 Просмотры Stories', 'boost_telegram_story_views')],
      [Markup.button.callback('❤️ Реакции Stories', 'boost_telegram_story_reactions')],
      [Markup.button.callback('🔄 Репосты', 'boost_telegram_shares')],
      [Markup.button.callback('🔙 Назад', 'category_social_boosting')]
    ]);
  }

  // Custom quantity selection keyboard
  static customQuantityKeyboard(service, platform) {
    return Markup.inlineKeyboard([
      // Quick selection buttons
      [Markup.button.callback('10', `quick_qty_${platform}_${service}_10`)],
      [Markup.button.callback('50', `quick_qty_${platform}_${service}_50`)],
      [Markup.button.callback('100', `quick_qty_${platform}_${service}_100`)],
      [Markup.button.callback('500', `quick_qty_${platform}_${service}_500`)],
      [Markup.button.callback('1000', `quick_qty_${platform}_${service}_1000`)],
      [Markup.button.callback('5000', `quick_qty_${platform}_${service}_5000`)],
      [Markup.button.callback('10000', `quick_qty_${platform}_${service}_10000`)],
      [Markup.button.callback('✍️ Ввести свое количество', `custom_qty_${platform}_${service}`)],
      [Markup.button.callback('🔙 Назад', `category_${platform}_boost`)]
    ]);
  }
}

module.exports = Keyboards;