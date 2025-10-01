const UserController = require('../controllers/UserController');
const OrderController = require('../controllers/OrderController');
const { formatPrice, formatDate } = require('../utils/helpers');
const Keyboards = require('../keyboards/keyboards');
const logger = require('../utils/logger');

class ProfileService {
  // Handle profile menu
  static async handleProfileMenu(ctx) {
    try {
      const user = ctx.session.user;
      const stats = await UserController.getUserStats(user.id);
      
      // Calculate total deposits
      const { Transaction } = require('../models');
      const deposits = await Transaction.findAll({
        where: {
          user_id: user.id,
          type: 'deposit',
          status: 'completed'
        }
      });
      
      const totalDeposits = deposits.reduce((sum, transaction) => {
        return sum + parseFloat(transaction.amount);
      }, 0);

      const profileMessage = `
👤 **Профиль пользователя**

📝 **Имя пользователя:** ${user.first_name || 'Не указано'}${user.username ? ` (@${user.username})` : ''}
📅 **Дата регистрации:** ${formatDate(user.created_at, 'DD.MM.YYYY')}
💰 **Текущий баланс:** ${formatPrice(stats.balance)}
📈 **Сумма пополнений:** ${formatPrice(totalDeposits)}
🛒 **Сумма покупок:** ${formatPrice(stats.totalSpent)}
🎁 **Заработано с рефералов:** ${formatPrice(stats.totalEarned)}
👥 **Количество рефералов:** ${stats.referralCount}

📊 **Статистика активности:**
• Последняя активность: ${formatDate(user.last_activity, 'DD.MM.YYYY HH:mm')}
• ID пользователя: \`${user.telegram_id}\`
      `;

      // Try to get user's profile photo
      try {
        const photos = await ctx.telegram.getUserProfilePhotos(user.telegram_id, 0, 1);
        
        if (photos.photos && photos.photos.length > 0) {
          // User has profile photo - send photo with caption
          const photoFileId = photos.photos[0][0].file_id;
          
          if (ctx.callbackQuery) {
            // Delete the previous message first
            try {
              await ctx.deleteMessage();
            } catch (e) {
              // Ignore delete errors
            }
          }
          
          await ctx.replyWithPhoto(photoFileId, {
            caption: profileMessage,
            parse_mode: 'Markdown',
            ...Keyboards.profileMenu()
          });
        } else {
          // No profile photo - send text message
          if (ctx.callbackQuery) {
            await ctx.editMessageText(profileMessage, {
              parse_mode: 'Markdown',
              ...Keyboards.profileMenu()
            });
          } else {
            await ctx.reply(profileMessage, {
              parse_mode: 'Markdown',
              ...Keyboards.profileMenu()
            });
          }
        }
      } catch (photoError) {
        // If getting profile photo fails, send text message
        logger.error('Error getting profile photo:', photoError);
        
        if (ctx.callbackQuery) {
          await ctx.editMessageText(profileMessage, {
            parse_mode: 'Markdown',
            ...Keyboards.profileMenu()
          });
        } else {
          await ctx.reply(profileMessage, {
            parse_mode: 'Markdown',
            ...Keyboards.profileMenu()
          });
        }
      }
    } catch (error) {
      logger.error('Error in handleProfileMenu:', error);
      await ctx.reply('❌ Ошибка при загрузке профиля.');
    }
  }

  // Handle purchase history
  static async handlePurchaseHistory(ctx, page = 1) {
    try {
      const user = ctx.session.user;
      const limit = 10;
      const orders = await OrderController.getOrdersByUser(user.id, page, limit);

      if (orders.count === 0) {
        await ctx.editMessageText(
          '📦 **История покупок**\n\nУ вас пока нет покупок.\nНачните покупки в нашем каталоге!',
          {
            parse_mode: 'Markdown',
            reply_markup: {
              inline_keyboard: [
                [{ text: '🛍️ Перейти к каталогу', callback_data: 'catalog' }],
                [{ text: '🔙 Назад в профиль', callback_data: 'profile' }]
              ]
            }
          }
        );
        return;
      }

      let message = '📦 **История покупок**\n\n';
      
      orders.rows.forEach((order, index) => {
        const statusEmojis = {
          pending: '⏳ Ожидает оплаты',
          paid: '💳 Оплачен',
          processing: '⚙️ Обрабатывается',
          completed: '✅ Завершен',
          cancelled: '❌ Отменен',
          refunded: '↩️ Возвращен'
        };

        message += `**${index + 1}. Заказ #${order.order_number}**\n`;
        message += `📅 Дата: ${formatDate(order.created_at, 'DD.MM.YYYY HH:mm')}\n`;
        message += `💰 Сумма: ${formatPrice(order.total_amount)}\n`;
        message += `📊 Статус: ${statusEmojis[order.status]}\n`;
        message += `📦 Товаров: ${order.items.length}\n`;
        
        // Show items
        if (order.items && order.items.length > 0) {
          message += '🛒 Товары:\n';
          order.items.forEach(item => {
            message += `  • ${item.product.name} x${item.quantity} = ${formatPrice(item.total_price)}\n`;
          });
        }
        
        message += '\n';
      });

      // Pagination
      const totalPages = Math.ceil(orders.count / limit);
      if (totalPages > 1) {
        message += `📄 Страница ${page} из ${totalPages} (всего заказов: ${orders.count})`;
      } else {
        message += `📊 Всего заказов: ${orders.count}`;
      }

      const keyboard = [];
      
      // Pagination buttons
      if (page > 1) {
        keyboard.push([
          { text: '⬅️ Предыдущая', callback_data: `purchase_history_${page - 1}` }
        ]);
      }
      
      if (page < totalPages) {
        keyboard.push([
          { text: '➡️ Следующая', callback_data: `purchase_history_${page + 1}` }
        ]);
      }
      
      keyboard.push([
        { text: '🔙 Назад в профиль', callback_data: 'profile' }
      ]);

      await ctx.editMessageText(message, {
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: keyboard }
      });
    } catch (error) {
      logger.error('Error in handlePurchaseHistory:', error);
      await ctx.reply('❌ Ошибка при загрузке истории покупок.');
    }
  }

  // Get user profile summary for other services
  static async getUserProfileSummary(userId) {
    try {
      const user = await require('../models').User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const stats = await UserController.getUserStats(userId);
      
      // Calculate total deposits
      const { Transaction } = require('../models');
      const deposits = await Transaction.findAll({
        where: {
          user_id: userId,
          type: 'deposit',
          status: 'completed'
        }
      });
      
      const totalDeposits = deposits.reduce((sum, transaction) => {
        return sum + parseFloat(transaction.amount);
      }, 0);

      return {
        user: {
          id: user.id,
          telegram_id: user.telegram_id,
          username: user.username,
          first_name: user.first_name,
          last_name: user.last_name,
          created_at: user.created_at,
          last_activity: user.last_activity,
          is_admin: user.is_admin,
          is_banned: user.is_banned
        },
        stats: {
          balance: stats.balance,
          totalSpent: stats.totalSpent,
          totalEarned: stats.totalEarned,
          totalDeposits: totalDeposits,
          referralCount: stats.referralCount,
          memberSince: stats.memberSince
        }
      };
    } catch (error) {
      logger.error('Error in getUserProfileSummary:', error);
      throw error;
    }
  }
}

module.exports = ProfileService;