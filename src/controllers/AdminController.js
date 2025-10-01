const { User, Product, Order, Transaction, ProductStock } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const moment = require('moment');

class AdminController {
  // Get basic statistics
  static async getBasicStats() {
    try {
      const [
        totalUsers,
        totalProducts,
        pendingOrders,
        todayOrders,
        totalRevenue
      ] = await Promise.all([
        User.count(),
        Product.count({ where: { is_active: true } }),
        Order.count({ where: { status: 'pending' } }),
        Order.count({
          where: {
            created_at: {
              [Op.gte]: moment().startOf('day').toDate()
            }
          }
        }),
        Order.sum('total_amount', {
          where: {
            status: 'completed',
            created_at: {
              [Op.gte]: moment().startOf('day').toDate()
            }
          }
        })
      ]);

      return {
        totalUsers,
        totalProducts,
        pendingOrders,
        todayOrders,
        todayRevenue: parseFloat(totalRevenue) || 0
      };
    } catch (error) {
      logger.error('Error in getBasicStats:', error);
      throw error;
    }
  }

  // Get detailed statistics
  static async getDetailedStats(days = 30) {
    try {
      const startDate = moment().subtract(days, 'days').startOf('day').toDate();

      // Revenue by day
      const revenueByDay = await Order.findAll({
        attributes: [
          [Order.sequelize.fn('DATE', Order.sequelize.col('created_at')), 'date'],
          [Order.sequelize.fn('SUM', Order.sequelize.col('total_amount')), 'revenue'],
          [Order.sequelize.fn('COUNT', Order.sequelize.col('id')), 'orders']
        ],
        where: {
          status: 'completed',
          created_at: { [Op.gte]: startDate }
        },
        group: [Order.sequelize.fn('DATE', Order.sequelize.col('created_at'))],
        order: [[Order.sequelize.fn('DATE', Order.sequelize.col('created_at')), 'ASC']]
      });

      // Orders by status
      const ordersByStatus = await Order.findAll({
        attributes: [
          'status',
          [Order.sequelize.fn('COUNT', Order.sequelize.col('id')), 'count']
        ],
        where: {
          created_at: { [Op.gte]: startDate }
        },
        group: ['status']
      });

      // Top products
      const topProducts = await Product.findAll({
        attributes: [
          'id',
          'name',
          'category',
          [Product.sequelize.fn('COUNT', Product.sequelize.col('OrderItems.id')), 'sales'],
          [Product.sequelize.fn('SUM', Product.sequelize.col('OrderItems.total_price')), 'revenue']
        ],
        include: [
          {
            model: require('../models').OrderItem,
            as: 'orderItems',
            attributes: [],
            include: [
              {
                model: Order,
                as: 'order',
                attributes: [],
                where: {
                  status: 'completed',
                  created_at: { [Op.gte]: startDate }
                }
              }
            ]
          }
        ],
        group: ['Product.id'],
        order: [[Product.sequelize.fn('COUNT', Product.sequelize.col('OrderItems.id')), 'DESC']],
        limit: 10
      });

      // User registrations by day
      const usersByDay = await User.findAll({
        attributes: [
          [User.sequelize.fn('DATE', User.sequelize.col('created_at')), 'date'],
          [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count']
        ],
        where: {
          created_at: { [Op.gte]: startDate }
        },
        group: [User.sequelize.fn('DATE', User.sequelize.col('created_at'))],
        order: [[User.sequelize.fn('DATE', User.sequelize.col('created_at')), 'ASC']]
      });

      return {
        revenueByDay: revenueByDay.map(item => ({
          date: item.dataValues.date,
          revenue: parseFloat(item.dataValues.revenue) || 0,
          orders: parseInt(item.dataValues.orders)
        })),
        ordersByStatus: ordersByStatus.map(item => ({
          status: item.status,
          count: parseInt(item.dataValues.count)
        })),
        topProducts: topProducts.map(item => ({
          id: item.id,
          name: item.name,
          category: item.category,
          sales: parseInt(item.dataValues.sales),
          revenue: parseFloat(item.dataValues.revenue) || 0
        })),
        usersByDay: usersByDay.map(item => ({
          date: item.dataValues.date,
          count: parseInt(item.dataValues.count)
        }))
      };
    } catch (error) {
      logger.error('Error in getDetailedStats:', error);
      throw error;
    }
  }

  // Get user management data
  static async getUserManagement(page = 1, limit = 20, search = null) {
    try {
      const offset = (page - 1) * limit;
      const whereClause = {};

      if (search) {
        whereClause[Op.or] = [
          { username: { [Op.like]: `%${search}%` } },
          { first_name: { [Op.like]: `%${search}%` } },
          { telegram_id: { [Op.like]: `%${search}%` } }
        ];
      }

      const users = await User.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        attributes: [
          'id', 'telegram_id', 'username', 'first_name', 'last_name',
          'balance', 'total_spent', 'total_earned', 'is_admin', 'is_banned',
          'referral_code', 'created_at', 'last_activity'
        ]
      });

      return users;
    } catch (error) {
      logger.error('Error in getUserManagement:', error);
      throw error;
    }
  }

  // Manage user (ban, unban, set admin)
  static async manageUser(userId, action, adminId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let updateData = {};
      let actionDescription = '';

      switch (action) {
        case 'ban':
          updateData.is_banned = true;
          actionDescription = 'User banned';
          break;
        case 'unban':
          updateData.is_banned = false;
          actionDescription = 'User unbanned';
          break;
        case 'make_admin':
          updateData.is_admin = true;
          actionDescription = 'User promoted to admin';
          break;
        case 'remove_admin':
          updateData.is_admin = false;
          actionDescription = 'Admin privileges removed';
          break;
        default:
          throw new Error('Invalid action');
      }

      await user.update(updateData);

      logger.logAdminAction(adminId, `user_${action}`, {
        target_user_id: userId,
        action: actionDescription
      });

      return user;
    } catch (error) {
      logger.error('Error in manageUser:', error);
      throw error;
    }
  }

  // Add balance to user
  static async addUserBalance(userId, amount, adminId, description = 'Admin adjustment') {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await require('./UserController').updateBalance(userId, amount, 'admin_adjustment');

      // Update transaction with admin info
      await Transaction.update(
        { description: `${description} (by admin)` },
        {
          where: {
            user_id: userId,
            type: 'admin_adjustment'
          },
          order: [['created_at', 'DESC']],
          limit: 1
        }
      );

      logger.logAdminAction(adminId, 'balance_adjustment', {
        target_user_id: userId,
        amount,
        description
      });

      return user;
    } catch (error) {
      logger.error('Error in addUserBalance:', error);
      throw error;
    }
  }

  // Broadcast message to all users
  static async broadcastMessage(message, adminId, targetType = 'all') {
    try {
      let users = [];

      switch (targetType) {
        case 'all':
          users = await User.findAll({
            where: { is_banned: false },
            attributes: ['telegram_id']
          });
          break;
        case 'active':
          users = await User.findAll({
            where: {
              is_banned: false,
              last_activity: {
                [Op.gte]: moment().subtract(7, 'days').toDate()
              }
            },
            attributes: ['telegram_id']
          });
          break;
        case 'customers':
          users = await User.findAll({
            where: {
              is_banned: false,
              total_spent: { [Op.gt]: 0 }
            },
            attributes: ['telegram_id']
          });
          break;
      }

      logger.logAdminAction(adminId, 'broadcast_message', {
        target_type: targetType,
        user_count: users.length,
        message_preview: message.substring(0, 100)
      });

      return {
        target_users: users.map(u => u.telegram_id),
        message,
        count: users.length
      };
    } catch (error) {
      logger.error('Error in broadcastMessage:', error);
      throw error;
    }
  }

  // Get order management data
  static async getOrderManagement(page = 1, limit = 20, status = null) {
    try {
      const offset = (page - 1) * limit;
      const whereClause = {};

      if (status) {
        whereClause.status = status;
      }

      return await Order.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'telegram_id', 'username', 'first_name']
          },
          {
            model: require('../models').OrderItem,
            as: 'items',
            include: [
              {
                model: Product,
                as: 'product',
                attributes: ['id', 'name', 'category']
              }
            ]
          }
        ]
      });
    } catch (error) {
      logger.error('Error in getOrderManagement:', error);
      throw error;
    }
  }

  // Manually process order
  static async processOrder(orderId, adminId, action) {
    try {
      const OrderController = require('./OrderController');
      const order = await OrderController.getOrderById(orderId);
      
      if (!order) {
        throw new Error('Order not found');
      }

      let result = null;

      switch (action) {
        case 'confirm_payment':
          result = await OrderController.confirmPayment(orderId, `admin_confirmed_${adminId}`);
          break;
        case 'complete':
          result = await OrderController.updateOrderStatus(orderId, 'completed', adminId);
          break;
        case 'cancel':
          result = await OrderController.cancelOrder(orderId, 'Cancelled by admin', adminId);
          break;
        case 'refund':
          result = await this.processRefund(orderId, adminId);
          break;
        default:
          throw new Error('Invalid action');
      }

      logger.logAdminAction(adminId, `order_${action}`, {
        order_id: orderId,
        order_number: order.order_number
      });

      return result;
    } catch (error) {
      logger.error('Error in processOrder:', error);
      throw error;
    }
  }

  // Process refund
  static async processRefund(orderId, adminId) {
    try {
      const order = await require('./OrderController').getOrderById(orderId);
      
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.status !== 'completed' && order.status !== 'paid') {
        throw new Error('Order cannot be refunded');
      }

      // Add refund amount to user balance
      await require('./UserController').updateBalance(
        order.user_id,
        parseFloat(order.total_amount),
        'refund'
      );

      // Update order status
      await order.update({ status: 'refunded' });

      // Create refund transaction
      await Transaction.create({
        user_id: order.user_id,
        type: 'refund',
        amount: order.total_amount,
        currency: 'USD',
        status: 'completed',
        order_id: orderId,
        description: `Refund for order ${order.order_number}`,
        processed_at: new Date()
      });

      logger.logAdminAction(adminId, 'order_refunded', {
        order_id: orderId,
        amount: order.total_amount
      });

      return order;
    } catch (error) {
      logger.error('Error in processRefund:', error);
      throw error;
    }
  }

  // Get product management data
  static async getProductManagement(page = 1, limit = 20, category = null) {
    try {
      const offset = (page - 1) * limit;
      const whereClause = {};

      if (category) {
        whereClause.category = category;
      }

      return await Product.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'username']
          }
        ]
      });
    } catch (error) {
      logger.error('Error in getProductManagement:', error);
      throw error;
    }
  }

  // Get system logs (placeholder)
  static async getSystemLogs(page = 1, limit = 50, level = null) {
    try {
      // In a real implementation, this would read from log files
      // For now, return recent transactions as activity logs
      const whereClause = {};
      const offset = (page - 1) * limit;

      return await Transaction.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username', 'first_name']
          }
        ]
      });
    } catch (error) {
      logger.error('Error in getSystemLogs:', error);
      throw error;
    }
  }
}

module.exports = AdminController;