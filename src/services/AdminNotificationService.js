const { formatPrice, formatDate } = require('../utils/helpers');
const logger = require('../utils/logger');

class AdminNotificationService {
  constructor(bot) {
    this.bot = bot;
    // Admin notification channel ID - set this in your environment
    this.adminChannelId = process.env.ADMIN_CHANNEL_ID || null;
    this.adminUserId = process.env.ADMIN_ID || null;
  }

  // Send new order notification to admin channel
  async sendNewOrderNotification(order, user) {
    try {
      if (!this.adminChannelId && !this.adminUserId) {
        logger.warn('Admin channel ID not configured');
        return;
      }

      const username = user.username ? `@${user.username}` : `${user.first_name} (ID: ${user.telegram_id})`;
      const orderTime = formatDate(order.created_at, 'DD.MM.YYYY HH:mm');

      const message = `
🆕 **НОВЫЙ ЗАКАЗ**

👤 **Покупатель:** ${username}
📋 **Заказ:** #${order.order_number}
💰 **Сумма:** ${formatPrice(order.total_amount, 'RUB')}
📅 **Время создания:** ${orderTime}
📊 **Статус:** Ожидает оплаты

🔗 **Детали заказа:**`;

      // Add order items
      if (order.items && order.items.length > 0) {
        order.items.forEach((item, index) => {
          message += `\n${index + 1}. ${item.product.name} x${item.quantity}`;
        });
      }

      const keyboard = {
        inline_keyboard: [
          [{ text: '👀 Просмотреть заказ', callback_data: `admin_view_order_${order.id}` }],
          [{ text: '📊 Статистика', callback_data: 'admin_stats' }]
        ]
      };

      // Send to admin channel if configured
      if (this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminChannelId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

      // Also send to admin user if configured
      if (this.adminUserId && this.adminUserId !== this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminUserId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

    } catch (error) {
      logger.error('Error sending new order notification:', error);
    }
  }

  // Send payment received notification
  async sendPaymentReceivedNotification(order, user) {
    try {
      if (!this.adminChannelId && !this.adminUserId) return;

      const username = user.username ? `@${user.username}` : `${user.first_name} (ID: ${user.telegram_id})`;
      const orderTime = formatDate(order.created_at, 'DD.MM.YYYY HH:mm');
      const paymentTime = formatDate(new Date(), 'DD.MM.YYYY HH:mm');

      const message = `
💳 **ОПЛАТА ПОЛУЧЕНА**

👤 **Покупатель:** ${username}
📋 **Заказ:** #${order.order_number}
💰 **Сумма:** ${formatPrice(order.total_amount, 'RUB')}
📅 **Время создания:** ${orderTime}
💳 **Время оплаты:** ${paymentTime}
📊 **Статус:** Ожидает выдачи

⚠️ **Требуется выдача товара!**`;

      const keyboard = {
        inline_keyboard: [
          [{ text: '✅ Товар выдан', callback_data: `admin_delivered_${order.id}` }],
          [{ text: '👀 Детали заказа', callback_data: `admin_view_order_${order.id}` }]
        ]
      };

      // Send to admin channel
      if (this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminChannelId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

      // Also send to admin user
      if (this.adminUserId && this.adminUserId !== this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminUserId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

    } catch (error) {
      logger.error('Error sending payment received notification:', error);
    }
  }

  // Send order delivered notification (green circles)
  async sendOrderDeliveredNotification(order, user) {
    try {
      if (!this.adminChannelId && !this.adminUserId) return;

      const username = user.username ? `@${user.username}` : `${user.first_name} (ID: ${user.telegram_id})`;
      const orderTime = formatDate(order.created_at, 'DD.MM.YYYY HH:mm');
      const completedTime = formatDate(order.completed_at || new Date(), 'DD.MM.YYYY HH:mm');

      const message = `
🟢🟢🟢 **ЗАКАЗ ВЫПОЛНЕН** 🟢🟢🟢

👤 **Покупатель:** ${username}
📋 **Заказ:** #${order.order_number}
💰 **Сумма:** ${formatPrice(order.total_amount, 'RUB')}
📅 **Время создания:** ${orderTime}
✅ **Время завершения:** ${completedTime}
📊 **Статус:** Получен

🎉 **Товар успешно выдан покупателю!**

🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢`;

      const keyboard = {
        inline_keyboard: [
          [{ text: '📊 Статистика продаж', callback_data: 'admin_stats' }],
          [{ text: '💰 Финансы', callback_data: 'admin_finances' }]
        ]
      };

      // Send to admin channel
      if (this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminChannelId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

      // Also send to admin user
      if (this.adminUserId && this.adminUserId !== this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminUserId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

    } catch (error) {
      logger.error('Error sending order delivered notification:', error);
    }
  }

  // Send order cancelled notification
  async sendOrderCancelledNotification(order, user, reason = '') {
    try {
      if (!this.adminChannelId && !this.adminUserId) return;

      const username = user.username ? `@${user.username}` : `${user.first_name} (ID: ${user.telegram_id})`;
      const orderTime = formatDate(order.created_at, 'DD.MM.YYYY HH:mm');
      const cancelTime = formatDate(new Date(), 'DD.MM.YYYY HH:mm');

      const message = `
❌ **ЗАКАЗ ОТМЕНЕН**

👤 **Покупатель:** ${username}
📋 **Заказ:** #${order.order_number}
💰 **Сумма:** ${formatPrice(order.total_amount, 'RUB')}
📅 **Время создания:** ${orderTime}
❌ **Время отмены:** ${cancelTime}
📊 **Статус:** Отменен

${reason ? `🔍 **Причина:** ${reason}` : ''}

💸 **Возврат средств обработан автоматически**`;

      const keyboard = {
        inline_keyboard: [
          [{ text: '📊 Статистика', callback_data: 'admin_stats' }]
        ]
      };

      // Send to admin channel
      if (this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminChannelId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

      // Also send to admin user
      if (this.adminUserId && this.adminUserId !== this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminUserId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

    } catch (error) {
      logger.error('Error sending order cancelled notification:', error);
    }
  }

  // Send new user registration notification
  async sendNewUserNotification(user) {
    try {
      if (!this.adminChannelId && !this.adminUserId) return;

      const username = user.username ? `@${user.username}` : `Без username`;
      const registrationTime = formatDate(user.created_at, 'DD.MM.YYYY HH:mm');

      const message = `
👤 **НОВЫЙ ПОЛЬЗОВАТЕЛЬ**

🆔 **ID:** ${user.telegram_id}
👤 **Имя:** ${user.first_name} ${user.last_name || ''}
📱 **Username:** ${username}
🌍 **Язык:** ${user.language || 'не указан'}
📅 **Регистрация:** ${registrationTime}

🎉 **Добро пожаловать в магазин!**`;

      const keyboard = {
        inline_keyboard: [
          [{ text: '👥 Все пользователи', callback_data: 'admin_users' }],
          [{ text: '📊 Статистика', callback_data: 'admin_stats' }]
        ]
      };

      // Send to admin channel
      if (this.adminChannelId) {
        await this.bot.telegram.sendMessage(this.adminChannelId, message, {
          parse_mode: 'Markdown',
          reply_markup: keyboard
        });
      }

    } catch (error) {
      logger.error('Error sending new user notification:', error);
    }
  }

  // Handle admin actions from notifications
  async handleAdminAction(ctx, action, orderId) {
    try {
      const OrderController = require('../controllers/OrderController');
      const UserController = require('../controllers/UserController');

      if (action === 'delivered') {
        // Mark order as delivered
        const order = await OrderController.getOrderById(orderId);
        if (!order) {
          await ctx.answerCbQuery('❌ Заказ не найден');
          return;
        }

        // Update order status
        await OrderController.updateOrderStatus(orderId, 'completed');
        
        // Get user info
        const user = await UserController.getUserById(order.user_id);
        
        // Send delivery confirmation to customer
        if (user) {
          const customerMessage = `
✅ **ЗАКАЗ ВЫПОЛНЕН**

📋 **Заказ:** #${order.order_number}
💰 **Сумма:** ${formatPrice(order.total_amount, 'RUB')}
🎉 **Ваш заказ успешно выполнен!**

Спасибо за покупку! 🙏`;

          await this.bot.telegram.sendMessage(user.telegram_id, customerMessage, {
            parse_mode: 'Markdown'
          });
        }

        // Send delivered notification
        await this.sendOrderDeliveredNotification(order, user);

        // Update the admin notification message
        await ctx.editMessageText(
          ctx.callbackQuery.message.text.replace('Ожидает выдачи', '🟢 ВЫПОЛНЕН 🟢'),
          {
            parse_mode: 'Markdown',
            reply_markup: {
              inline_keyboard: [
                [{ text: '✅ Заказ выполнен', callback_data: 'completed' }]
              ]
            }
          }
        );

        await ctx.answerCbQuery('✅ Заказ отмечен как выполненный');

      } else if (action === 'view_order') {
        // Show order details
        const order = await OrderController.getOrderById(orderId);
        if (!order) {
          await ctx.answerCbQuery('❌ Заказ не найден');
          return;
        }

        let orderDetails = `📋 **Детали заказа #${order.order_number}**\n\n`;
        orderDetails += `💰 **Сумма:** ${formatPrice(order.total_amount, 'RUB')}\n`;
        orderDetails += `📊 **Статус:** ${order.status}\n`;
        orderDetails += `📅 **Создан:** ${formatDate(order.created_at)}\n\n`;
        orderDetails += `**Товары:**\n`;

        if (order.items) {
          order.items.forEach((item, index) => {
            orderDetails += `${index + 1}. ${item.product.name} x${item.quantity} = ${formatPrice(item.total_price, 'RUB')}\n`;
          });
        }

        await ctx.reply(orderDetails, { parse_mode: 'Markdown' });
        await ctx.answerCbQuery();
      }

    } catch (error) {
      logger.error('Error handling admin action:', error);
      await ctx.answerCbQuery('❌ Ошибка выполнения действия');
    }
  }
}

module.exports = AdminNotificationService;