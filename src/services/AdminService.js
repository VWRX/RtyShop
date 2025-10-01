const AdminController = require('../controllers/AdminController');
const ProductController = require('../controllers/ProductController');
const UserController = require('../controllers/UserController');
const { formatPrice, formatDate } = require('../utils/helpers');
const { User, Product } = require('../models');
const logger = require('../utils/logger');

class AdminService {
  // Promote user to admin by username
  static async promoteUserByUsername(ctx, username) {
    try {
      // Remove @ if present
      const cleanUsername = username.replace('@', '');
      
      // Find user by username
      const user = await User.findOne({
        where: { username: cleanUsername }
      });

      if (!user) {
        await ctx.reply(`❌ Пользователь с username @${cleanUsername} не найден.`);
        return false;
      }

      if (user.is_admin) {
        await ctx.reply(`⚠️ Пользователь @${cleanUsername} уже является администратором.`);
        return false;
      }

      // Promote to admin
      await user.update({ is_admin: true });

      logger.logAdminAction(ctx.session.user.id, 'user_promoted_to_admin', {
        target_user_id: user.id,
        target_username: cleanUsername
      });

      await ctx.reply(`✅ Пользователь @${cleanUsername} (${user.first_name}) назначен администратором!`);
      return true;
    } catch (error) {
      logger.error('Error in promoteUserByUsername:', error);
      await ctx.reply('❌ Ошибка при назначении администратора.');
      return false;
    }
  }

  // Handle product creation
  static async handleProductCreation(ctx, productData) {
    try {
      const adminId = ctx.session.user.id;
      
      // Validate required fields
      if (!productData.name || !productData.price || !productData.category) {
        throw new Error('Необходимо указать название, цену и категорию товара');
      }

      const product = await ProductController.createProduct({
        name: productData.name,
        description: productData.description || '',
        category: productData.category,
        price: parseFloat(productData.price),
        stock_quantity: 0, // Will be added separately
        currency: 'USD',
        is_active: true,
        auto_delivery: productData.auto_delivery !== false,
        min_order_quantity: productData.min_order_quantity || 1,
        max_order_quantity: productData.max_order_quantity || 100,
        country: productData.country || null,
        provider: productData.provider || null,
        account_type: productData.account_type || null,
        verification_status: productData.verification_status || null
      }, adminId);

      const message = `✅ **Товар создан успешно!**

📦 **Название:** ${product.name}
💰 **Цена:** ${formatPrice(product.price)}
📂 **Категория:** ${product.category}
📝 **Описание:** ${product.description}
🚚 **Автодоставка:** ${product.auto_delivery ? 'Включена' : 'Отключена'}

Теперь добавьте товары в инвентарь используя команду добавления стока.`;

      await ctx.reply(message, { parse_mode: 'Markdown' });
      return product;
    } catch (error) {
      logger.error('Error in handleProductCreation:', error);
      await ctx.reply(`❌ Ошибка при создании товара: ${error.message}`);
      return null;
    }
  }

  // Handle stock addition
  static async handleStockAddition(ctx, productId, stockData) {
    try {
      const adminId = ctx.session.user.id;
      
      if (!Array.isArray(stockData) || stockData.length === 0) {
        throw new Error('Данные товара должны быть в виде массива');
      }

      const stocks = await ProductController.addBulkStock(productId, stockData, adminId);
      
      await ctx.reply(`✅ Добавлено ${stocks.length} единиц товара в инвентарь!`);
      return stocks;
    } catch (error) {
      logger.error('Error in handleStockAddition:', error);
      await ctx.reply(`❌ Ошибка при добавлении товара: ${error.message}`);
      return null;
    }
  }

  // Get admin statistics
  static async getAdminStatistics() {
    try {
      const stats = await AdminController.getBasicStats();
      const detailedStats = await AdminController.getDetailedStats(7); // Last 7 days

      return {
        basic: stats,
        detailed: detailedStats,
        summary: {
          totalUsers: stats.totalUsers,
          totalProducts: stats.totalProducts,
          pendingOrders: stats.pendingOrders,
          weekRevenue: detailedStats.revenueByDay.reduce((sum, day) => sum + day.revenue, 0),
          topProduct: detailedStats.topProducts[0] || null
        }
      };
    } catch (error) {
      logger.error('Error in getAdminStatistics:', error);
      throw error;
    }
  }

  // Handle admin command parsing
  static parseAdminCommand(text) {
    const lines = text.trim().split('\n');
    const command = lines[0].toLowerCase();
    
    switch (command) {
      case '/добавить_товар':
      case '/add_product':
        return this.parseAddProductCommand(lines);
      
      case '/добавить_админа':
      case '/add_admin':
        return this.parseAddAdminCommand(lines);
      
      case '/добавить_сток':  
      case '/add_stock':
        return this.parseAddStockCommand(lines);
        
      default:
        return null;
    }
  }

  // Parse add product command
  static parseAddProductCommand(lines) {
    try {
      const productData = {};
      
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const [key, ...valueParts] = line.split(':');
        const value = valueParts.join(':').trim();
        
        switch (key.toLowerCase()) {
          case 'название':
          case 'name':
            productData.name = value;
            break;
          case 'описание':
          case 'description':
            productData.description = value;
            break;
          case 'категория':
          case 'category':
            productData.category = value;
            break;
          case 'цена':
          case 'price':
            productData.price = parseFloat(value);
            break;
          case 'страна':
          case 'country':
            productData.country = value;
            break;
          case 'поставщик':
          case 'provider':
            productData.provider = value;
            break;
          case 'тип':
          case 'type':
            productData.account_type = value;
            break;
        }
      }
      
      return { type: 'add_product', data: productData };
    } catch (error) {
      return null;
    }
  }

  // Parse add admin command
  static parseAddAdminCommand(lines) {
    try {
      const username = lines[1] ? lines[1].trim() : null;
      return { type: 'add_admin', data: { username } };
    } catch (error) {
      return null;
    }
  }

  // Parse add stock command
  static parseAddStockCommand(lines) {
    try {
      const productId = lines[1] ? parseInt(lines[1].trim()) : null;
      const stockData = [];
      
      for (let i = 2; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        try {
          const data = JSON.parse(line);
          stockData.push(data);
        } catch (e) {
          // If not JSON, treat as simple text data
          stockData.push({ data: line });
        }
      }
      
      return { type: 'add_stock', data: { productId, stockData } };
    } catch (error) {
      return null;
    }
  }

  // Get available product categories
  static getProductCategories() {
    return [
      // Popular Social Media
      { key: 'popular_social', name: '🔥 Популярные соц.сети' },
      { key: 'instagram_premium', name: 'Instagram премиум' },
      { key: 'tiktok_verified', name: 'TikTok верифицированные' },
      { key: 'twitter_verified', name: 'Twitter/X с галочкой' },
      { key: 'youtube_monetized', name: 'YouTube монетизация' },
      { key: 'facebook_business', name: 'Facebook бизнес' },
      { key: 'linkedin_premium', name: 'LinkedIn профи' },
      
      // Telegram Stars
      { key: 'telegram_stars', name: '⭐ Telegram Stars' },
      
      // Social Media Boosting
      { key: 'social_boosting', name: '📈 Накрутка соц.сетей' },
      { key: 'instagram_boost', name: 'Instagram накрутка' },
      { key: 'tiktok_boost', name: 'TikTok накрутка' },
      { key: 'youtube_boost', name: 'YouTube накрутка' },
      { key: 'twitter_boost', name: 'Twitter/X накрутка' },
      { key: 'facebook_boost', name: 'Facebook накрутка' },
      { key: 'telegram_boost', name: 'Telegram накрутка' },
      { key: 'vk_boost', name: 'VK накрутка' },
      { key: 'twitch_boost', name: 'Twitch накрутка' },
      
      // Traditional Categories
      { key: 'phone_numbers', name: 'Номера телефонов' },
      { key: 'instagram_accounts', name: 'Instagram аккаунты' },
      { key: 'whatsapp_accounts', name: 'WhatsApp аккаунты' },
      { key: 'google_accounts', name: 'Google аккаунты' },
      { key: 'facebook_accounts', name: 'Facebook аккаунты' },
      { key: 'twitter_accounts', name: 'Twitter аккаунты' },
      { key: 'linkedin_accounts', name: 'LinkedIn аккаунты' },
      { key: 'tiktok_accounts', name: 'TikTok аккаунты' },
      { key: 'youtube_accounts', name: 'YouTube аккаунты' },
      { key: 'discord_accounts', name: 'Discord аккаунты' },
      { key: 'telegram_accounts', name: 'Telegram аккаунты' },
      { key: 'pinterest_accounts', name: 'Pinterest аккаунты' },
      { key: 'snapchat_accounts', name: 'Snapchat аккаунты' },
      { key: 'vk_accounts', name: 'VK аккаунты' },
      { key: 'other', name: 'Другие услуги' }
    ];
  }

  // Format admin help message
  static getAdminHelpMessage() {
    return `
🔧 **Команды администратора:**

**👑 Назначить администратора:**
\`/добавить_админа\`
\`username\`

**📦 Добавить товар:**
\`/добавить_товар\`
\`название: Название товара\`
\`описание: Описание товара\`
\`категория: phone_numbers\`
\`цена: 10.50\`
\`страна: USA\`

**📦 Добавить сток (товары):**
\`/добавить_сток\`
\`ID_товара\`
\`{"data": "товар1"}\`
\`{"data": "товар2"}\`

**📂 Доступные категории:**

**🔥 Популярные соц.сети:**
• popular_social - Популярные соц.сети
• instagram_premium - Instagram премиум
• tiktok_verified - TikTok верифицированные
• twitter_verified - Twitter/X с галочкой
• youtube_monetized - YouTube монетизация
• facebook_business - Facebook бизнес
• linkedin_premium - LinkedIn профи

**⭐ Telegram Stars:**
• telegram_stars - Telegram Stars

**📈 Накрутка соц.сетей:**
• social_boosting - Накрутка соц.сетей
• instagram_boost - Instagram накрутка
• tiktok_boost - TikTok накрутка
• youtube_boost - YouTube накрутка
• twitter_boost - Twitter/X накрутка
• facebook_boost - Facebook накрутка
• telegram_boost - Telegram накрутка
• vk_boost - VK накрутка
• twitch_boost - Twitch накрутка

**🔐 Аккаунты:**
• phone_numbers - Номера телефонов
• instagram_accounts - Instagram аккаунты  
• whatsapp_accounts - WhatsApp аккаунты
• google_accounts - Google аккаунты
• facebook_accounts - Facebook аккаунты
• twitter_accounts - Twitter аккаунты
• linkedin_accounts - LinkedIn аккаунты
• tiktok_accounts - TikTok аккаунты
• youtube_accounts - YouTube аккаунты
• discord_accounts - Discord аккаунты
• telegram_accounts - Telegram аккаунты
• pinterest_accounts - Pinterest аккаунты
• snapchat_accounts - Snapchat аккаунты
• vk_accounts - VK аккаунты
• other - Другие услуги

**Примеры:**
\`/добавить_админа\`
\`testuser\`

\`/добавить_товар\`
\`название: USA номера\`
\`описание: Качественные номера США\`
\`категория: phone_numbers\`
\`цена: 2.50\`
\`страна: USA\`
    `;
  }
}

module.exports = AdminService;