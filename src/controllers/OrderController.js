const { Order, OrderItem, User, Product, ProductStock, Transaction } = require('../models');
const { generateOrderNumber } = require('../utils/helpers');
const CartController = require('./CartController');
const ProductController = require('./ProductController');
const UserController = require('./UserController');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

class OrderController {
  // Create order from cart
  static async createOrderFromCart(userId) {
    try {
      const cartSummary = await CartController.getCartSummary(userId);
      
      if (!cartSummary.valid) {
        throw new Error(`Cart validation failed: ${cartSummary.errors.join(', ')}`);
      }

      const orderNumber = generateOrderNumber();
      const totalAmount = cartSummary.summary.total;

      // Create order
      const order = await Order.create({
        order_number: orderNumber,
        user_id: userId,
        total_amount: totalAmount,
        currency: 'USD',
        status: 'pending',
        payment_status: 'pending',
        expires_at: new Date(Date.now() + (parseInt(process.env.PAYMENT_TIMEOUT) || 3600) * 1000)
      });

      // Create order items
      const orderItems = [];
      for (const item of cartSummary.items) {
        const orderItem = await OrderItem.create({
          order_id: order.id,
          product_id: item.product.id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.total_price,
          product_data: {
            name: item.product.name,
            category: item.product.category,
            description: item.product.description
          }
        });

        orderItems.push(orderItem);
      }

      // Clear cart after successful order creation
      await CartController.clearCart(userId);

      logger.logUserAction(userId, 'order_created', {
        order_id: order.id,
        order_number: orderNumber,
        total_amount: totalAmount
      });

      return {
        order,
        items: orderItems
      };
    } catch (error) {
      logger.error('Error in createOrderFromCart:', error);
      throw error;
    }
  }

  // Get order by ID
  static async getOrderById(orderId, userId = null) {
    try {
      const whereClause = { id: orderId };
      if (userId) {
        whereClause.user_id = userId;
      }

      return await Order.findOne({
        where: whereClause,
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [
              {
                model: Product,
                as: 'product'
              }
            ]
          },
          {
            model: User,
            as: 'user',
            attributes: ['id', 'telegram_id', 'username', 'first_name']
          }
        ]
      });
    } catch (error) {
      logger.error('Error in getOrderById:', error);
      throw error;
    }
  }

  // Get orders by user
  static async getOrdersByUser(userId, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;

      return await Order.findAndCountAll({
        where: { user_id: userId },
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: OrderItem,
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
      logger.error('Error in getOrdersByUser:', error);
      throw error;
    }
  }

  // Update order status
  static async updateOrderStatus(orderId, status, updatedBy = null) {
    try {
      const order = await Order.findByPk(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      const oldStatus = order.status;
      await order.update({ 
        status,
        completed_at: status === 'completed' ? new Date() : null
      });

      logger.logUserAction(updatedBy || order.user_id, 'order_status_updated', {
        order_id: orderId,
        old_status: oldStatus,
        new_status: status
      });

      // If order is completed, process delivery
      if (status === 'completed') {
        await this.processOrderDelivery(orderId);
      }

      return order;
    } catch (error) {
      logger.error('Error in updateOrderStatus:', error);
      throw error;
    }
  }

  // Process payment for order
  static async processPayment(orderId, paymentMethod, paymentData = {}) {
    try {
      const order = await this.getOrderById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.status !== 'pending') {
        throw new Error('Order is not in pending status');
      }

      // Update order with payment information
      await order.update({
        payment_method: paymentMethod,
        payment_status: 'pending',
        ...paymentData
      });

      // Create transaction record
      await Transaction.create({
        user_id: order.user_id,
        type: 'purchase',
        amount: order.total_amount,
        currency: order.currency,
        status: 'pending',
        payment_method: paymentMethod,
        order_id: order.id,
        description: `Order ${order.order_number}`,
        metadata: paymentData
      });

      logger.logPayment(order.user_id, orderId, order.total_amount, order.currency, 'pending');

      return order;
    } catch (error) {
      logger.error('Error in processPayment:', error);
      throw error;
    }
  }

  // Confirm payment
  static async confirmPayment(orderId, transactionHash = null) {
    try {
      const order = await this.getOrderById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      // Update order status
      await order.update({
        status: 'paid',
        payment_status: 'confirmed',
        transaction_hash: transactionHash
      });

      // Update transaction
      await Transaction.update(
        {
          status: 'completed',
          transaction_hash: transactionHash,
          processed_at: new Date()
        },
        {
          where: {
            order_id: orderId,
            type: 'purchase'
          }
        }
      );

      // Update user's total spent
      const user = await User.findByPk(order.user_id);
      await user.update({
        total_spent: parseFloat(user.total_spent) + parseFloat(order.total_amount)
      });

      // Process referral bonus if user was referred
      if (user.referred_by) {
        await UserController.processReferralBonus(user.referred_by, order.total_amount);
      }

      logger.logPayment(order.user_id, orderId, order.total_amount, order.currency, 'confirmed');

      // Auto-deliver if enabled
      await this.processOrderDelivery(orderId);

      return order;
    } catch (error) {
      logger.error('Error in confirmPayment:', error);
      throw error;
    }
  }

  // Process order delivery
  static async processOrderDelivery(orderId) {
    try {
      const order = await this.getOrderById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.status !== 'paid' && order.status !== 'processing') {
        return false; // Order not ready for delivery
      }

      await order.update({ status: 'processing' });

      const deliveryData = [];
      
      // Process each order item
      for (const item of order.items) {
        const product = item.product;
        
        if (!product.auto_delivery) {
          continue; // Skip manual delivery items
        }

        // Reserve stock for this item
        const reservedStock = await ProductController.reserveStock(
          product.id, 
          item.quantity
        );

        if (reservedStock.length < item.quantity) {
          logger.error('Insufficient stock for delivery', {
            order_id: orderId,
            product_id: product.id,
            required: item.quantity,
            available: reservedStock.length
          });
          continue;
        }

        // Mark stock as used
        const stockIds = reservedStock.map(stock => stock.id);
        await ProductController.consumeStock(stockIds, orderId);

        // Prepare delivery data
        const itemDeliveryData = reservedStock.map(stock => stock.data);
        
        // Update order item with delivery data
        await item.update({
          delivery_data: itemDeliveryData,
          status: 'delivered'
        });

        deliveryData.push({
          product: product.name,
          category: product.category,
          quantity: item.quantity,
          data: itemDeliveryData
        });
      }

      // Update order status to completed
      await order.update({
        status: 'completed',
        delivery_data: deliveryData,
        completed_at: new Date()
      });

      logger.logUserAction(order.user_id, 'order_delivered', {
        order_id: orderId,
        items_count: deliveryData.length
      });

      return deliveryData;
    } catch (error) {
      logger.error('Error in processOrderDelivery:', error);
      throw error;
    }
  }

  // Cancel order
  static async cancelOrder(orderId, reason = 'User cancelled', cancelledBy = null) {
    try {
      const order = await this.getOrderById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.status === 'completed') {
        throw new Error('Cannot cancel completed order');
      }

      await order.update({
        status: 'cancelled',
        notes: reason
      });

      // Cancel pending transactions
      await Transaction.update(
        { status: 'cancelled' },
        {
          where: {
            order_id: orderId,
            status: 'pending'
          }
        }
      );

      logger.logUserAction(cancelledBy || order.user_id, 'order_cancelled', {
        order_id: orderId,
        reason
      });

      return order;
    } catch (error) {
      logger.error('Error in cancelOrder:', error);
      throw error;
    }
  }

  // Get all orders (admin only)
  static async getAllOrders(page = 1, limit = 20, status = null) {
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
            model: OrderItem,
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
      logger.error('Error in getAllOrders:', error);
      throw error;
    }
  }

  // Get order statistics
  static async getOrderStats(userId = null) {
    try {
      const whereClause = userId ? { user_id: userId } : {};

      const stats = await Order.findAll({
        where: whereClause,
        attributes: [
          'status',
          [Order.sequelize.fn('COUNT', Order.sequelize.col('id')), 'count'],
          [Order.sequelize.fn('SUM', Order.sequelize.col('total_amount')), 'total_amount']
        ],
        group: ['status']
      });

      return stats.map(stat => ({
        status: stat.status,
        count: parseInt(stat.dataValues.count),
        total_amount: parseFloat(stat.dataValues.total_amount) || 0
      }));
    } catch (error) {
      logger.error('Error in getOrderStats:', error);
      throw error;
    }
  }
}

module.exports = OrderController;