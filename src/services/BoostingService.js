const { formatPrice, convertCurrency } = require('../utils/helpers');
const { User, Product, Cart } = require('../models');
const logger = require('../utils/logger');
const CurrencyService = require('./CurrencyService');

class BoostingService {
  constructor() {
    this.currencyService = new CurrencyService();
  }

  // Calculate dynamic pricing based on quantity (base prices in USD)
  static calculatePrice(service, platform, quantity, currency = 'USD') {
    const currencyService = new CurrencyService();
    
    const basePrices = {
      // Instagram pricing per unit (USD)
      instagram: {
        followers: 0.01,         // $0.01 per follower
        likes: 0.002,            // $0.002 per like
        views: 0.0005,           // $0.0005 per view
        comments: 0.05,          // $0.05 per comment
        story_likes: 0.003,      // $0.003 per story like
        story_views: 0.001,      // $0.001 per story view
        saves: 0.008,            // $0.008 per save
        shares: 0.01             // $0.01 per share
      },
      // TikTok pricing per unit (USD)
      tiktok: {
        followers: 0.008,        // $0.008 per follower
        likes: 0.0015,           // $0.0015 per like
        views: 0.0003,           // $0.0003 per view
        comments: 0.04,          // $0.04 per comment
        shares: 0.015,           // $0.015 per share
        saves: 0.01              // $0.01 per save
      },
      // YouTube pricing per unit (USD)
      youtube: {
        subscribers: 0.05,       // $0.05 per subscriber
        likes: 0.008,            // $0.008 per like
        views: 0.001,            // $0.001 per view
        comments: 0.08,          // $0.08 per comment
        shares: 0.02,            // $0.02 per share
        watch_time: 0.005        // $0.005 per hour
      },
      // Telegram pricing per unit (USD)
      telegram: {
        members: 0.015,          // $0.015 per member
        views: 0.0008,           // $0.0008 per view
        reactions: 0.004,        // $0.004 per reaction
        story_views: 0.002,      // $0.002 per story view
        story_reactions: 0.005,  // $0.005 per story reaction
        shares: 0.012            // $0.012 per share
      },
      // Twitter/X pricing per unit (USD)
      twitter: {
        followers: 0.012,        // $0.012 per follower
        likes: 0.005,            // $0.005 per like
        retweets: 0.015,         // $0.015 per retweet
        replies: 0.025,          // $0.025 per reply
        views: 0.0008            // $0.0008 per view
      },
      // Facebook pricing per unit (USD)
      facebook: {
        likes: 0.008,            // $0.008 per like
        followers: 0.01,         // $0.01 per follower
        shares: 0.018,           // $0.018 per share
        comments: 0.04           // $0.04 per comment
      },
      // VK pricing per unit (USD)
      vk: {
        likes: 0.003,            // $0.003 per like
        followers: 0.006,        // $0.006 per follower
        shares: 0.01,            // $0.01 per share
        comments: 0.025,         // $0.025 per comment
        views: 0.0002            // $0.0002 per view
      },
      // Twitch pricing per unit (USD)
      twitch: {
        followers: 0.02,         // $0.02 per follower
        views: 0.002,            // $0.002 per view
        chat_messages: 0.05,     // $0.05 per chat message
        clips_views: 0.003       // $0.003 per clip view
      }
    };

    const platformPrices = basePrices[platform];
    if (!platformPrices || !platformPrices[service]) {
      return currencyService.convertCurrency(1, 'USD', currency); // Default price
    }

    const basePrice = platformPrices[service];
    let totalPriceUSD = basePrice * quantity;

    // Apply bulk discounts
    if (quantity >= 10000) {
      totalPriceUSD *= 0.7; // 30% discount for 10k+
    } else if (quantity >= 5000) {
      totalPriceUSD *= 0.75; // 25% discount for 5k+
    } else if (quantity >= 1000) {
      totalPriceUSD *= 0.8; // 20% discount for 1k+
    } else if (quantity >= 500) {
      totalPriceUSD *= 0.85; // 15% discount for 500+
    } else if (quantity >= 100) {
      totalPriceUSD *= 0.9; // 10% discount for 100+
    } else if (quantity >= 50) {
      totalPriceUSD *= 0.95; // 5% discount for 50+
    }

    // Convert to target currency
    const convertedPrice = currencyService.convertCurrency(totalPriceUSD, 'USD', currency);
    
    // Minimum price based on currency
    const minimumPrices = {
      'USD': 0.5,
      'EUR': 0.45,
      'RUB': 50,
      'UAH': 20,
      'KZT': 250,
      'BYN': 1.5
    };
    
    const minPrice = minimumPrices[currency] || currencyService.convertCurrency(0.5, 'USD', currency);
    return Math.max(convertedPrice, minPrice);
  }

  // Get service description
  static getServiceDescription(service, platform, quantity) {
    const serviceNames = {
      followers: 'Подписчики',
      likes: 'Лайки',
      views: 'Просмотры',
      comments: 'Комментарии',
      story_likes: 'Лайки на Stories',
      story_views: 'Просмотры Stories',
      saves: 'Сохранения',
      shares: 'Репосты',
      members: 'Участники канала',
      reactions: 'Реакции на посты',
      story_reactions: 'Реакции на Stories',
      subscribers: 'Подписчики канала',
      retweets: 'Ретвиты',
      replies: 'Ответы'
    };

    const platformNames = {
      instagram: 'Instagram',
      tiktok: 'TikTok',
      youtube: 'YouTube',
      telegram: 'Telegram',
      twitter: 'Twitter/X',
      facebook: 'Facebook'
    };

    const serviceName = serviceNames[service] || service;
    const platformName = platformNames[platform] || platform;

    return `${quantity.toLocaleString()} ${serviceName} для ${platformName}`;
  }

  // Create custom boosting order
  static async createCustomBoostingOrder(ctx, platform, service, quantity) {
    try {
      const user = ctx.session.user;
      const userCurrency = user.preferred_currency || 'USD';
      
      // Validate quantity
      if (quantity < 10 || quantity > 20000) {
        await ctx.reply('❌ Количество должно быть от 10 до 20,000');
        return false;
      }

      // Calculate price in user's preferred currency
      const price = this.calculatePrice(service, platform, quantity, userCurrency);
      const description = this.getServiceDescription(service, platform, quantity);

      // Check user balance (convert user balance to their preferred currency for comparison)
      const currencyService = new CurrencyService();
      const userBalanceInPreferredCurrency = currencyService.convertCurrency(user.balance, 'USD', userCurrency);
      const hasEnoughBalance = userBalanceInPreferredCurrency >= price;

      const orderMessage = `
📈 **Заказ накрутки**

🎯 **Услуга:** ${description}
💰 **Цена:** ${formatPrice(price, userCurrency)}
⏱️ **Время выполнения:** 24-72 часа
📊 **Качество:** Премиум

${hasEnoughBalance ? '✅ У вас достаточно средств' : `⚠️ **Ваш баланс:** ${formatPrice(userBalanceInPreferredCurrency, userCurrency)}`}

Подтвердите заказ:`;

      const keyboard = {
        inline_keyboard: hasEnoughBalance ? [
          [{ text: '✅ Подтвердить заказ', callback_data: `confirm_boost_${platform}_${service}_${quantity}` }],
          [{ text: '🛒 Добавить в корзину', callback_data: `cart_boost_${platform}_${service}_${quantity}` }],
          [{ text: '🔙 Назад', callback_data: `boost_${platform}_${service}` }]
        ] : [
          [{ text: '🛒 Добавить в корзину', callback_data: `cart_boost_${platform}_${service}_${quantity}` }],
          [{ text: '💳 Пополнить баланс', callback_data: 'deposit' }],
          [{ text: '🔙 Назад', callback_data: `boost_${platform}_${service}` }]
        ]
      };

      await ctx.editMessageText(orderMessage, {
        parse_mode: 'Markdown',
        reply_markup: keyboard
      });

      return true;
    } catch (error) {
      logger.error('Create custom boosting order error:', error);
      await ctx.reply('❌ Ошибка создания заказа. Попробуйте ещё раз.');
      return false;
    }
  }

  // Handle platform-specific boosting services
  static async handlePlatformBoosting(ctx, platform) {
    try {
      const platformMessages = {
        instagram: {
          title: '📸 **Instagram Накрутка**',
          description: `🚀 **Профессиональная накрутка Instagram:**

• Подписчики от живых аккаунтов
• Лайки на посты и Stories  
• Просмотры видео и Stories
• Качественные комментарии
• Сохранения и репосты

💡 **Особенности:**
• Постепенная накрутка (безопасно)
• Живые активные аккаунты
• Гарантия качества
• Поддержка 24/7

Выберите тип накрутки:`
        },
        tiktok: {
          title: '🎵 **TikTok Накрутка**',
          description: `🎯 **Взрывная накрутка TikTok:**

• Подписчики с активностью
• Лайки на видео
• Просмотры для попадания в рекомендации
• Комментарии и репосты
• Сохранения в избранное

🔥 **Преимущества:**
• Быстрый набор популярности
• Алгоритм TikTok любит активность
• Органический рост после накрутки
• Безопасные методы

Выберите услугу:`
        },
        telegram: {
          title: '✉️ **Telegram Накрутка**',
          description: `📡 **Мощная накрутка Telegram:**

• Подписчики канала (живые)
• Просмотры постов
• Реакции на посты и Stories
• Репосты в другие каналы
• Комментарии под постами

⚡ **Эффект:**
• Увеличение охвата канала
• Рост доверия к контенту
• Лучшее позиционирование
• Монетизация канала

Выберите тип накрутки:`
        }
      };

      const platformData = platformMessages[platform];
      if (!platformData) {
        await ctx.reply('❌ Платформа не поддерживается');
        return;
      }

      // Get appropriate keyboard method
      const keyboardMethods = {
        instagram: 'instagramBoostingServices',
        tiktok: 'tiktokBoostingServices', 
        telegram: 'telegramBoostingServices'
      };

      const keyboardMethod = keyboardMethods[platform];
      if (!keyboardMethod) {
        await ctx.reply('❌ Меню не найдено');
        return;
      }

      const Keyboards = require('../keyboards/keyboards');
      const keyboard = Keyboards[keyboardMethod]();

      await ctx.editMessageText(`${platformData.title}

${platformData.description}`, {
        parse_mode: 'Markdown',
        ...keyboard
      });

    } catch (error) {
      logger.error('Handle platform boosting error:', error);
      await ctx.reply('❌ Ошибка загрузки услуг');
    }
  }

  // Get pricing info for a service
  static getPricingInfo(service, platform) {
    const examples = {
      instagram: {
        followers: '10 = 10₽, 100 = 95₽, 1000 = 850₽, 10000 = 7500₽',
        likes: '10 = 2₽, 100 = 19₽, 1000 = 170₽, 10000 = 1500₽',
        views: '100 = 5₽, 1000 = 43₽, 10000 = 375₽, 100000 = 3750₽'
      },
      tiktok: {
        followers: '10 = 8₽, 100 = 76₽, 1000 = 680₽, 10000 = 6000₽',
        likes: '10 = 2₽, 100 = 14₽, 1000 = 128₽, 10000 = 1125₽',
        views: '100 = 3₽, 1000 = 26₽, 10000 = 225₽, 100000 = 2250₽'
      },
      telegram: {
        members: '10 = 15₽, 100 = 143₽, 1000 = 1275₽, 10000 = 11250₽',
        views: '100 = 8₽, 1000 = 68₽, 10000 = 600₽, 100000 = 6000₽',
        reactions: '10 = 4₽, 100 = 38₽, 1000 = 340₽, 10000 = 3000₽'
      }
    };

    return examples[platform]?.[service] || 'Цены рассчитываются индивидуально';
  }
}

module.exports = BoostingService;