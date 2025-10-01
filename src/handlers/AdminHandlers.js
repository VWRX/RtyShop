const AdminController = require('../controllers/AdminController');
const ProductController = require('../controllers/ProductController');
const UserController = require('../controllers/UserController');
const { PerformanceOptimizer } = require('../utils/performance');
const { formatPrice, formatDate } = require('../utils/helpers');
const logger = require('../utils/logger');

class AdminHandlers {
  constructor(bot) {
    this.bot = bot;
    this.registerHandlers();
  }

  registerHandlers() {
    // Admin Statistics handler
    this.bot.action('admin_stats', async (ctx) => {
      if (!ctx.isAdmin) {
        return PerformanceOptimizer.immediateAnswer(ctx, '❌ Доступ запрещен');
      }

      PerformanceOptimizer.immediateAnswer(ctx);
      
      try {
        const stats = await AdminController.getDetailedStats(30);
        const basicStats = await AdminController.getBasicStats();
        
        // Calculate total revenue for the period
        const totalRevenue = stats.revenueByDay.reduce((sum, day) => sum + day.revenue, 0);
        const totalOrders = stats.revenueByDay.reduce((sum, day) => sum + day.orders, 0);
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
        
        const statsMessage = `
📊 **Подробная статистика (30 дней)**

💰 **Финансы:**
• Общий доход: $${totalRevenue.toFixed(2)}
• Всего заказов: ${totalOrders}
• Средний чек: $${avgOrderValue.toFixed(2)}
• Доход сегодня: $${basicStats.todayRevenue}

👥 **Пользователи:**
• Всего: ${basicStats.totalUsers}
• Новых за 30 дней: ${stats.usersByDay.reduce((sum, day) => sum + day.count, 0)}
• Активных покупателей: ${stats.ordersByStatus.reduce((sum, s) => s.status === 'completed' ? sum + s.count : sum, 0)}

📦 **Товары:**
• Всего товаров: ${basicStats.totalProducts}
• Ожидающих заказов: ${basicStats.pendingOrders}

🏆 **Топ товары:**
${stats.topProducts.slice(0, 5).map((p, i) => `${i+1}. ${p.name} (${p.sales} продаж)`).join('\n')}

📈 **Заказы по статусам:**
${stats.ordersByStatus.map(s => `• ${s.status}: ${s.count}`).join('\n')}
        `;

        await ctx.editMessageText(statsMessage, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: '🔄 Обновить', callback_data: 'admin_stats' }],
              [{ text: '📊 Экспорт данных', callback_data: 'admin_export_stats' }],
              [{ text: '🔙 Админ панель', callback_data: 'admin' }]
            ]
          }
        });
      } catch (error) {
        logger.error('Admin stats error:', error);
        await ctx.reply('❌ Ошибка загрузки статистики.');
      }
    });

    // Admin Products Management handler
    this.bot.action('admin_products', async (ctx) => {
      if (!ctx.isAdmin) {
        return PerformanceOptimizer.immediateAnswer(ctx, '❌ Доступ запрещен');
      }

      PerformanceOptimizer.immediateAnswer(ctx);
      
      try {
        const products = await AdminController.getProductManagement(1, 10);
        
        let productsMessage = `
📦 **Управление товарами**

📊 **Найдено товаров:** ${products.count}

🛍️ **Последние товары:**
`;

        products.rows.slice(0, 5).forEach((product, index) => {
          const status = product.is_active ? '✅' : '❌';
          productsMessage += `
${index + 1}. ${status} ${product.name}
   💰 Цена: $${product.price}
   📂 Категория: ${product.category}
   📦 Остаток: ${product.stock || 'Неограничено'}
`;
        });

        await ctx.editMessageText(productsMessage, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [
                { text: '➕ Добавить товар', callback_data: 'admin_add_product' },
                { text: '📝 Редактировать', callback_data: 'admin_edit_products_list' }
              ],
              [
                { text: '🗑️ Удалить товар', callback_data: 'admin_delete_product_list' },
                { text: '📊 Статистика товаров', callback_data: 'admin_product_stats' }
              ],
              [
                { text: '📂 Управление категориями', callback_data: 'admin_categories' },
                { text: '💰 Массовое изменение цен', callback_data: 'admin_bulk_price' }
              ],
              [{ text: '🔙 Админ панель', callback_data: 'admin' }]
            ]
          }
        });
      } catch (error) {
        logger.error('Admin products error:', error);
        await ctx.reply('❌ Ошибка загрузки товаров.');
      }
    });

    // Admin Transactions handler
    this.bot.action('admin_transactions', async (ctx) => {
      if (!ctx.isAdmin) {
        return PerformanceOptimizer.immediateAnswer(ctx, '❌ Доступ запрещен');
      }

      PerformanceOptimizer.immediateAnswer(ctx);
      
      try {
        const transactions = await AdminController.getSystemLogs(1, 10);
        
        let transactionsMessage = `
💰 **Управление транзакциями**

📊 **Всего транзакций:** ${transactions.count}

💳 **Последние транзакции:**
`;

        transactions.rows.slice(0, 8).forEach((transaction, index) => {
          const status = transaction.status === 'completed' ? '✅' : 
                        transaction.status === 'pending' ? '⏳' : '❌';
          const amount = parseFloat(transaction.amount);
          const amountStr = amount >= 0 ? `+$${amount.toFixed(2)}` : `-$${Math.abs(amount).toFixed(2)}`;
          
          transactionsMessage += `
${index + 1}. ${status} ${transaction.user?.first_name || 'Пользователь'}
   💰 ${amountStr} ${transaction.currency || 'USD'}
   🏷️ ${transaction.type}
   📅 ${formatDate(transaction.created_at)}
`;
        });

        await ctx.editMessageText(transactionsMessage, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [
                { text: '🔍 Поиск транзакций', callback_data: 'admin_search_transactions' },
                { text: '📊 Отчет по транзакциям', callback_data: 'admin_transaction_report' }
              ],
              [
                { text: '💸 Возврат средств', callback_data: 'admin_refund_list' },
                { text: '⚠️ Проблемные транзакции', callback_data: 'admin_problem_transactions' }
              ],
              [
                { text: '📈 Аналитика платежей', callback_data: 'admin_payment_analytics' },
                { text: '💳 Методы оплаты', callback_data: 'admin_payment_methods' }
              ],
              [{ text: '🔙 Админ панель', callback_data: 'admin' }]
            ]
          }
        });
      } catch (error) {
        logger.error('Admin transactions error:', error);
        await ctx.reply('❌ Ошибка загрузки транзакций.');
      }
    });

    // Admin Settings handler
    this.bot.action('admin_settings', async (ctx) => {
      if (!ctx.isAdmin) {
        return PerformanceOptimizer.immediateAnswer(ctx, '❌ Доступ запрещен');
      }

      PerformanceOptimizer.immediateAnswer(ctx);
      
      try {
        const settingsMessage = `
⚙️ **Настройки системы**

🔧 **Основные настройки:**
• Комиссия реферальной системы: ${(parseFloat(process.env.REFERRAL_BONUS || 0.05) * 100)}%
• Минимальная сумма депозита: $${process.env.MIN_DEPOSIT || 1}
• Максимальная сумма депозита: $${process.env.MAX_DEPOSIT || 10000}
• Автоматическое подтверждение: ${process.env.AUTO_CONFIRM === 'true' ? '✅' : '❌'}

📞 **Контакты:**
• Поддержка: ${process.env.SUPPORT_USERNAME || '@Support'}
• Канал: ${process.env.CHANNEL_USERNAME || '@Channel'}

🔒 **Безопасность:**
• Режим обслуживания: ${process.env.MAINTENANCE_MODE === 'true' ? '🔴 Включен' : '✅ Отключен'}
• Логирование: ✅ Включено
• Антиспам: ✅ Включен

Выберите настройку для изменения:
        `;

        await ctx.editMessageText(settingsMessage, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [
                { text: '💰 Комиссии и лимиты', callback_data: 'admin_financial_settings' },
                { text: '📞 Контактная информация', callback_data: 'admin_contact_settings' }
              ],
              [
                { text: '🔒 Настройки безопасности', callback_data: 'admin_security_settings' },
                { text: '🎨 Настройки интерфейса', callback_data: 'admin_ui_settings' }
              ],
              [
                { text: '📧 Настройки уведомлений', callback_data: 'admin_notification_settings' },
                { text: '🔄 Настройки бэкапа', callback_data: 'admin_backup_settings' }
              ],
              [
                { text: '🛠️ Режим обслуживания', callback_data: 'admin_maintenance_mode' },
                { text: '📊 Настройки аналитики', callback_data: 'admin_analytics_settings' }
              ],
              [{ text: '🔙 Админ панель', callback_data: 'admin' }]
            ]
          }
        });
      } catch (error) {
        logger.error('Admin settings error:', error);
        await ctx.reply('❌ Ошибка загрузки настроек.');
      }
    });

    // Admin Broadcast handler
    this.bot.action('admin_broadcast', async (ctx) => {
      if (!ctx.isAdmin) {
        return PerformanceOptimizer.immediateAnswer(ctx, '❌ Доступ запрещен');
      }

      PerformanceOptimizer.immediateAnswer(ctx);
      
      try {
        const userStats = await AdminController.getBasicStats();
        
        const broadcastMessage = `
📢 **Массовая рассылка**

👥 **Статистика пользователей:**
• Всего пользователей: ${userStats.totalUsers}
• Активных за 7 дней: ${Math.floor(userStats.totalUsers * 0.6)} (примерно)
• Покупателей: ${Math.floor(userStats.totalUsers * 0.3)} (примерно)

📋 **Типы рассылки:**
• 🌍 Всем пользователям
• 🔥 Только активным (7 дней)
• 💰 Только покупателям
• 👑 Только VIP пользователям

⚠️ **Важно:** Рассылка будет отправлена немедленно!

Выберите тип рассылки:
        `;

        await ctx.editMessageText(broadcastMessage, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [
                { text: '🌍 Всем пользователям', callback_data: 'admin_broadcast_all' },
                { text: '🔥 Активным пользователям', callback_data: 'admin_broadcast_active' }
              ],
              [
                { text: '💰 Покупателям', callback_data: 'admin_broadcast_customers' },
                { text: '👑 VIP пользователям', callback_data: 'admin_broadcast_vip' }
              ],
              [
                { text: '📊 История рассылок', callback_data: 'admin_broadcast_history' },
                { text: '⏰ Запланированные', callback_data: 'admin_broadcast_scheduled' }
              ],
              [
                { text: '📝 Шаблоны сообщений', callback_data: 'admin_broadcast_templates' },
                { text: '📈 Статистика рассылок', callback_data: 'admin_broadcast_stats' }
              ],
              [{ text: '🔙 Админ панель', callback_data: 'admin' }]
            ]
          }
        });
      } catch (error) {
        logger.error('Admin broadcast error:', error);
        await ctx.reply('❌ Ошибка загрузки рассылки.');
      }
    });

    // Admin Add Category handler
    this.bot.action('admin_add_category', async (ctx) => {
      if (!ctx.isAdmin) {
        return PerformanceOptimizer.immediateAnswer(ctx, '❌ Доступ запрещен');
      }

      PerformanceOptimizer.immediateAnswer(ctx);
      
      try {
        ctx.session.awaitingInput = {
          type: 'admin_add_category',
          step: 'name'
        };

        const categoryMessage = `
📂 **Добавление новой категории**

📋 **Существующие категории:**
• Instagram аккаунты
• WhatsApp аккаунты  
• Google аккаунты
• Facebook аккаунты
• Twitter аккаунты
• Discord аккаунты
• YouTube каналы
• TikTok аккаунты
• Номера телефонов
• Telegram Stars
• Накрутка соц.сетей

✍️ **Введите название новой категории:**

Например: "Steam аккаунты" или "Netflix подписки"
        `;

        await ctx.editMessageText(categoryMessage, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: '❌ Отменить', callback_data: 'admin_products' }]
            ]
          }
        });
      } catch (error) {
        logger.error('Admin add category error:', error);
        await ctx.reply('❌ Ошибка добавления категории.');
      }
    });

    // Admin Add Product handler
    this.bot.action('admin_add_product', async (ctx) => {
      if (!ctx.isAdmin) {
        return PerformanceOptimizer.immediateAnswer(ctx, '❌ Доступ запрещен');
      }

      PerformanceOptimizer.immediateAnswer(ctx);
      
      try {
        ctx.session.awaitingInput = {
          type: 'admin_add_product',
          step: 'name',
          productData: {}
        };

        const addProductMessage = `
➕ **Добавление нового товара**

📋 **Пошаговое создание товара:**

1️⃣ Название товара
2️⃣ Описание товара  
3️⃣ Категория
4️⃣ Цена (в USD)
5️⃣ Количество/Сток
6️⃣ Контент товара

✍️ **Шаг 1: Введите название товара**

Например: "Instagram аккаунт с 10K подписчиками"
        `;

        await ctx.editMessageText(addProductMessage, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: '❌ Отменить', callback_data: 'admin_products' }]
            ]
          }
        });
      } catch (error) {
        logger.error('Admin add product error:', error);
        await ctx.reply('❌ Ошибка добавления товара.');
      }
    });
  }
}

module.exports = AdminHandlers;