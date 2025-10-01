const { Product, ProductStock, User } = require('../models');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

class ProductController {
  // Get products by category
  static async getProductsByCategory(category, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;
      
      return await Product.findAndCountAll({
        where: {
          category,
          is_active: true,
          stock_quantity: { [Op.gt]: 0 }
        },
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
      logger.error('Error in getProductsByCategory:', error);
      throw error;
    }
  }

  // Get product by ID
  static async getProductById(productId) {
    try {
      return await Product.findOne({
        where: {
          id: productId,
          is_active: true
        },
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'username']
          },
          {
            model: ProductStock,
            as: 'stock',
            where: { is_used: false },
            required: false
          }
        ]
      });
    } catch (error) {
      logger.error('Error in getProductById:', error);
      throw error;
    }
  }

  // Search products
  static async searchProducts(query, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;
      
      return await Product.findAndCountAll({
        where: {
          [Op.and]: [
            { is_active: true },
            { stock_quantity: { [Op.gt]: 0 } },
            {
              [Op.or]: [
                { name: { [Op.like]: `%${query}%` } },
                { description: { [Op.like]: `%${query}%` } },
                { category: { [Op.like]: `%${query}%` } }
              ]
            }
          ]
        },
        limit,
        offset,
        order: [['created_at', 'DESC']]
      });
    } catch (error) {
      logger.error('Error in searchProducts:', error);
      throw error;
    }
  }

  // Create new product (admin only)
  static async createProduct(productData, createdBy) {
    try {
      const product = await Product.create({
        ...productData,
        created_by: createdBy
      });

      logger.logAdminAction(createdBy, 'product_created', { product_id: product.id });
      return product;
    } catch (error) {
      logger.error('Error in createProduct:', error);
      throw error;
    }
  }

  // Update product (admin only)
  static async updateProduct(productId, updateData, updatedBy) {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      await product.update(updateData);
      logger.logAdminAction(updatedBy, 'product_updated', { product_id: productId });
      
      return product;
    } catch (error) {
      logger.error('Error in updateProduct:', error);
      throw error;
    }
  }

  // Delete product (admin only)
  static async deleteProduct(productId, deletedBy) {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Soft delete by setting is_active to false
      await product.update({ is_active: false });
      logger.logAdminAction(deletedBy, 'product_deleted', { product_id: productId });
      
      return true;
    } catch (error) {
      logger.error('Error in deleteProduct:', error);
      throw error;
    }
  }

  // Add stock to product
  static async addStock(productId, stockData, addedBy) {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Validate stock data based on product category
      this.validateStockData(product.category, stockData);

      // Create stock entry
      const stock = await ProductStock.create({
        product_id: productId,
        data: stockData,
        added_by: addedBy
      });

      // Update product stock quantity
      await product.increment('stock_quantity', { by: 1 });

      logger.logAdminAction(addedBy, 'stock_added', {
        product_id: productId,
        stock_id: stock.id
      });

      return stock;
    } catch (error) {
      logger.error('Error in addStock:', error);
      throw error;
    }
  }

  // Add bulk stock
  static async addBulkStock(productId, stockArray, addedBy) {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      const stockEntries = stockArray.map(stockData => {
        this.validateStockData(product.category, stockData);
        return {
          product_id: productId,
          data: stockData,
          added_by: addedBy
        };
      });

      const stocks = await ProductStock.bulkCreate(stockEntries);

      // Update product stock quantity
      await product.increment('stock_quantity', { by: stocks.length });

      logger.logAdminAction(addedBy, 'bulk_stock_added', {
        product_id: productId,
        count: stocks.length
      });

      return stocks;
    } catch (error) {
      logger.error('Error in addBulkStock:', error);
      throw error;
    }
  }

  // Reserve stock for order
  static async reserveStock(productId, quantity = 1) {
    try {
      const availableStock = await ProductStock.findAll({
        where: {
          product_id: productId,
          is_used: false
        },
        limit: quantity,
        order: [['created_at', 'ASC']]
      });

      if (availableStock.length < quantity) {
        throw new Error('Insufficient stock');
      }

      // Mark stock as reserved (we'll use a temporary flag)
      const stockIds = availableStock.map(stock => stock.id);
      
      return availableStock;
    } catch (error) {
      logger.error('Error in reserveStock:', error);
      throw error;
    }
  }

  // Consume stock for completed order
  static async consumeStock(stockIds, orderId) {
    try {
      await ProductStock.update(
        {
          is_used: true,
          used_in_order_id: orderId,
          used_at: new Date()
        },
        {
          where: {
            id: { [Op.in]: stockIds }
          }
        }
      );

      // Update product stock quantities
      const stocks = await ProductStock.findAll({
        where: { id: { [Op.in]: stockIds } },
        include: [{ model: Product, as: 'product' }]
      });

      for (const stock of stocks) {
        await stock.product.decrement('stock_quantity', { by: 1 });
      }

      logger.info('Stock consumed for order', { stock_ids: stockIds, order_id: orderId });
      return true;
    } catch (error) {
      logger.error('Error in consumeStock:', error);
      throw error;
    }
  }

  // Validate stock data based on product category
  static validateStockData(category, stockData) {
    const requiredFields = {
      phone_numbers: ['number', 'country'],
      instagram_accounts: ['username', 'password', 'email'],
      whatsapp_accounts: ['number', 'verification_code'],
      google_accounts: ['email', 'password'],
      facebook_accounts: ['email', 'password'],
      twitter_accounts: ['username', 'password', 'email'],
      discord_accounts: ['email', 'password', 'username']
    };

    const required = requiredFields[category] || [];
    
    for (const field of required) {
      if (!stockData[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    return true;
  }

  // Get stock for product (admin only)
  static async getProductStock(productId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      
      return await ProductStock.findAndCountAll({
        where: { product_id: productId },
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: User,
            as: 'addedBy',
            attributes: ['id', 'username']
          }
        ]
      });
    } catch (error) {
      logger.error('Error in getProductStock:', error);
      throw error;
    }
  }

  // Get all products (admin only)
  static async getAllProducts(page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      
      return await Product.findAndCountAll({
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
      logger.error('Error in getAllProducts:', error);
      throw error;
    }
  }

  // Get product categories with counts
  static async getCategoryCounts() {
    try {
      const categories = await Product.findAll({
        attributes: [
          'category',
          [Product.sequelize.fn('COUNT', Product.sequelize.col('id')), 'count'],
          [Product.sequelize.fn('SUM', Product.sequelize.col('stock_quantity')), 'total_stock']
        ],
        where: { is_active: true },
        group: ['category']
      });

      return categories.map(cat => ({
        category: cat.category,
        count: parseInt(cat.dataValues.count),
        stock: parseInt(cat.dataValues.total_stock) || 0
      }));
    } catch (error) {
      logger.error('Error in getCategoryCounts:', error);
      throw error;
    }
  }

  // Get all categories (for navigation)
  static async getAllCategories() {
    try {
      const categories = await Product.findAll({
        attributes: [
          'category',
          [Product.sequelize.fn('COUNT', Product.sequelize.col('id')), 'product_count'],
          [Product.sequelize.fn('SUM', Product.sequelize.col('stock_quantity')), 'total_stock']
        ],
        where: { is_active: true },
        group: ['category'],
        order: [['category', 'ASC']]
      });

      return categories.map(cat => ({
        name: cat.category,
        product_count: parseInt(cat.dataValues.product_count),
        total_stock: parseInt(cat.dataValues.total_stock) || 0
      }));
    } catch (error) {
      logger.error('Error in getAllCategories:', error);
      // Return default categories if database query fails
      return [
        { name: 'Phone Numbers', product_count: 0, total_stock: 0 },
        { name: 'Instagram Accounts', product_count: 0, total_stock: 0 },
        { name: 'WhatsApp Accounts', product_count: 0, total_stock: 0 },
        { name: 'Google Accounts', product_count: 0, total_stock: 0 },
        { name: 'Facebook Accounts', product_count: 0, total_stock: 0 },
        { name: 'Twitter Accounts', product_count: 0, total_stock: 0 },
        { name: 'Discord Accounts', product_count: 0, total_stock: 0 }
      ];
    }
  }
}

module.exports = ProductController;