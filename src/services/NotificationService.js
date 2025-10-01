const logger = require('../utils/logger');
const { User } = require('../models');

class NotificationService {
  constructor(bot) {
    this.bot = bot;
    this.notificationTypes = {
      PAYMENT_RECEIVED: 'payment_received',
      ORDER_COMPLETED: 'order_completed',
      ORDER_CANCELLED: 'order_cancelled',
      BALANCE_LOW: 'balance_low',
      SYSTEM_MAINTENANCE: 'system_maintenance',
      SECURITY_ALERT: 'security_alert',
      PROMOTION: 'promotion',
      PRODUCT_RESTOCKED: 'product_restocked',
      CURRENCY_UPDATED: 'currency_updated',
      NEW_FEATURE: 'new_feature'
    };
    
    this.notificationSettings = {
      // Default notification preferences
      payments: true,
      orders: true,
      promos: true,
      system: true,
      security: true
    };
  }

  // Send important notification to user
  async sendNotification(userId, type, data = {}) {
    try {
      const user = await User.findByPk(userId);
      if (!user || user.is_banned) {
        return false;
      }

      // Check user notification preferences
      const userPrefs = await this.getUserNotificationPreferences(userId);
      if (!this.shouldSendNotification(type, userPrefs)) {
        return false;
      }

      const message = this.formatNotificationMessage(type, data, user.preferred_currency || 'USD');
      
      if (message) {
        await this.bot.telegram.sendMessage(user.telegram_id, message, {
          parse_mode: 'HTML',
          disable_web_page_preview: true
        });
        
        logger.info(`Notification sent to user ${userId}: ${type}`);
        return true;
      }
      
      return false;
    } catch (error) {
      logger.error('Error sending notification:', error);
      return false;
    }
  }

  // Format notification message based on type
  formatNotificationMessage(type, data, currency = 'USD') {
    const { formatPrice } = require('../utils/helpers');
    
    switch (type) {
      case this.notificationTypes.PAYMENT_RECEIVED:
        return `💰 <b>Платеж получен!</b>\n\n` +
               `Сумма: ${formatPrice(data.amount, currency)}\n` +
               `Заказ: #${data.orderNumber}\n` +
               `Способ оплаты: ${data.paymentMethod}\n\n` +
               `✅ Ваш заказ обрабатывается!`;

      case this.notificationTypes.ORDER_COMPLETED:
        return `🎉 <b>Заказ выполнен!</b>\n\n` +
               `Заказ: #${data.orderNumber}\n` +
               `Товар: ${data.productName}\n` +
               `Количество: ${data.quantity}\n\n` +
               `📦 Товар доставлен в ваш аккаунт!`;

      case this.notificationTypes.ORDER_CANCELLED:
        return `❌ <b>Заказ отменен</b>\n\n` +
               `Заказ: #${data.orderNumber}\n` +
               `Сумма возврата: ${formatPrice(data.refundAmount, currency)}\n\n` +
               `💰 Средства возвращены на ваш баланс.`;

      case this.notificationTypes.BALANCE_LOW:
        return `⚠️ <b>Низкий баланс</b>\n\n` +
               `Текущий баланс: ${formatPrice(data.balance, currency)}\n\n` +
               `💳 Пополните баланс для продолжения покупок.`;

      case this.notificationTypes.SYSTEM_MAINTENANCE:
        return `🔧 <b>Техническое обслуживание</b>\n\n` +
               `⏰ Время: ${data.startTime} - ${data.endTime}\n` +
               `📝 Описание: ${data.description}\n\n` +
               `🙏 Приносим извинения за временные неудобства.`;

      case this.notificationTypes.SECURITY_ALERT:
        return `🚨 <b>Уведомление безопасности</b>\n\n` +
               `📍 IP: ${data.ip}\n` +
               `⏰ Время: ${data.time}\n` +
               `🔐 Действие: ${data.action}\n\n` +
               `❓ Если это были не вы, немедленно свяжитесь с поддержкой: @RtySquad`;

      case this.notificationTypes.PROMOTION:
        return `🎁 <b>Специальное предложение!</b>\n\n` +
               `📋 ${data.title}\n` +
               `💰 Скидка: ${data.discount}%\n` +
               `⏰ До: ${data.endDate}\n\n` +
               `🛍️ Не упустите возможность сэкономить!`;

      case this.notificationTypes.PRODUCT_RESTOCKED:
        return `📦 <b>Товар снова в наличии!</b>\n\n` +
               `🛍️ ${data.productName}\n` +
               `💰 Цена: ${formatPrice(data.price, currency)}\n` +
               `📊 Количество: ${data.stock}\n\n` +
               `⚡ Успейте купить, пока не разобрали!`;

      case this.notificationTypes.CURRENCY_UPDATED:
        return `💱 <b>Валюта обновлена</b>\n\n` +
               `🆕 Новая валюта: ${data.newCurrency}\n` +
               `📊 Курс: 1 USD = ${formatPrice(1, data.newCurrency)}\n\n` +
               `✅ Все цены автоматически пересчитаны.`;

      case this.notificationTypes.NEW_FEATURE:
        return `🚀 <b>Новая функция!</b>\n\n` +
               `✨ ${data.featureName}\n` +
               `📝 ${data.description}\n\n` +
               `🎯 Попробуйте прямо сейчас!`;

      default:
        return null;
    }
  }

  // Check if notification should be sent based on user preferences
  shouldSendNotification(type, userPrefs) {
    switch (type) {
      case this.notificationTypes.PAYMENT_RECEIVED:
      case this.notificationTypes.ORDER_COMPLETED:
      case this.notificationTypes.ORDER_CANCELLED:
      case this.notificationTypes.BALANCE_LOW:
        return userPrefs.payments || userPrefs.orders;
        
      case this.notificationTypes.PROMOTION:
      case this.notificationTypes.PRODUCT_RESTOCKED:
        return userPrefs.promos;
        
      case this.notificationTypes.SYSTEM_MAINTENANCE:
      case this.notificationTypes.NEW_FEATURE:
      case this.notificationTypes.CURRENCY_UPDATED:
        return userPrefs.system;
        
      case this.notificationTypes.SECURITY_ALERT:
        return true; // Always send security alerts
        
      default:
        return false;
    }
  }

  // Get user notification preferences
  async getUserNotificationPreferences(userId) {
    try {
      // In a real app, this would be stored in database
      // For now, return default settings
      return this.notificationSettings;
    } catch (error) {
      logger.error('Error getting notification preferences:', error);
      return this.notificationSettings;
    }
  }

  // Update user notification preferences
  async updateUserNotificationPreferences(userId, preferences) {
    try {
      // In a real app, this would update database
      // For now, just log the change
      logger.info(`Updated notification preferences for user ${userId}:`, preferences);
      return true;
    } catch (error) {
      logger.error('Error updating notification preferences:', error);
      return false;
    }
  }

  // Send bulk notification to all users
  async sendBulkNotification(type, data = {}, targetUsers = null) {
    try {
      let users;
      
      if (targetUsers) {
        users = await User.findAll({
          where: { id: targetUsers },
          attributes: ['id', 'telegram_id', 'is_banned', 'preferred_currency']
        });
      } else {
        users = await User.findAll({
          where: { is_banned: false },
          attributes: ['id', 'telegram_id', 'is_banned', 'preferred_currency']
        });
      }

      let sentCount = 0;
      const batchSize = 10; // Send in batches to avoid rate limits

      for (let i = 0; i < users.length; i += batchSize) {
        const batch = users.slice(i, i + batchSize);
        const promises = batch.map(user => this.sendNotification(user.id, type, data));
        
        const results = await Promise.allSettled(promises);
        sentCount += results.filter(result => result.status === 'fulfilled' && result.value).length;
        
        // Small delay between batches
        if (i + batchSize < users.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      logger.info(`Bulk notification sent to ${sentCount}/${users.length} users`);
      return { sent: sentCount, total: users.length };
    } catch (error) {
      logger.error('Error sending bulk notification:', error);
      return { sent: 0, total: 0 };
    }
  }

  // Send admin notification
  async sendAdminNotification(message, urgent = false) {
    try {
      const adminUsers = await User.findAll({
        where: { is_admin: true, is_banned: false },
        attributes: ['telegram_id']
      });

      const urgentPrefix = urgent ? '🚨 <b>СРОЧНО!</b>\n\n' : '';
      const formattedMessage = urgentPrefix + message;

      for (const admin of adminUsers) {
        try {
          await this.bot.telegram.sendMessage(admin.telegram_id, formattedMessage, {
            parse_mode: 'HTML'
          });
        } catch (error) {
          logger.error(`Failed to send admin notification to ${admin.telegram_id}:`, error);
        }
      }

      logger.info(`Admin notification sent to ${adminUsers.length} admins`);
      return true;
    } catch (error) {
      logger.error('Error sending admin notification:', error);
      return false;
    }
  }

  // Schedule notification (for future implementation)
  scheduleNotification(userId, type, data, sendAt) {
    // This would integrate with a job queue system like Bull or Agenda
    logger.info(`Notification scheduled for user ${userId} at ${sendAt}: ${type}`);
  }
}

module.exports = NotificationService;