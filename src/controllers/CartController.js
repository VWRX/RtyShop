const { Cart, Product, User } = require('../models');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

class CartController {
  // Add item to cart
  static async addToCart(userId, productId, quantity = 1) {
    try {
      const product = await Product.findOne({
        where: {
          id: productId,
          is_active: true
        }
      });

      if (!product) {
        throw new Error('Product not found or inactive');
      }

      if (product.stock_quantity < quantity) {
        throw new Error('Insufficient stock');
      }

      if (quantity < product.min_order_quantity) {
        throw new Error(`Minimum order quantity is ${product.min_order_quantity}`);
      }

      if (quantity > product.max_order_quantity) {
        throw new Error(`Maximum order quantity is ${product.max_order_quantity}`);
      }

      // Check if item already in cart
      let cartItem = await Cart.findOne({
        where: {
          user_id: userId,
          product_id: productId
        }
      });

      if (cartItem) {
        // Update quantity
        const newQuantity = cartItem.quantity + quantity;
        
        if (newQuantity > product.stock_quantity) {
          throw new Error('Insufficient stock for requested quantity');
        }

        if (newQuantity > product.max_order_quantity) {
          throw new Error(`Maximum order quantity is ${product.max_order_quantity}`);
        }

        await cartItem.update({ quantity: newQuantity });
      } else {
        // Create new cart item
        cartItem = await Cart.create({
          user_id: userId,
          product_id: productId,
          quantity
        });
      }

      logger.logUserAction(userId, 'cart_add', {
        product_id: productId,
        quantity
      });

      return cartItem;
    } catch (error) {
      logger.error('Error in addToCart:', error);
      throw error;
    }
  }

  // Remove item from cart
  static async removeFromCart(userId, productId) {
    try {
      const deleted = await Cart.destroy({
        where: {
          user_id: userId,
          product_id: productId
        }
      });

      if (deleted) {
        logger.logUserAction(userId, 'cart_remove', { product_id: productId });
      }

      return deleted > 0;
    } catch (error) {
      logger.error('Error in removeFromCart:', error);
      throw error;
    }
  }

  // Update cart item quantity
  static async updateCartQuantity(userId, productId, quantity) {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      if (quantity < 1) {
        return await this.removeFromCart(userId, productId);
      }

      if (quantity < product.min_order_quantity) {
        throw new Error(`Minimum order quantity is ${product.min_order_quantity}`);
      }

      if (quantity > product.max_order_quantity) {
        throw new Error(`Maximum order quantity is ${product.max_order_quantity}`);
      }

      if (quantity > product.stock_quantity) {
        throw new Error('Insufficient stock');
      }

      const [updated] = await Cart.update(
        { quantity },
        {
          where: {
            user_id: userId,
            product_id: productId
          }
        }
      );

      if (updated) {
        logger.logUserAction(userId, 'cart_update', {
          product_id: productId,
          quantity
        });
      }

      return updated > 0;
    } catch (error) {
      logger.error('Error in updateCartQuantity:', error);
      throw error;
    }
  }

  // Get user's cart
  static async getCart(userId) {
    try {
      const cartItems = await Cart.findAll({
        where: { user_id: userId },
        include: [
          {
            model: Product,
            as: 'product',
            where: { is_active: true },
            required: true
          }
        ],
        order: [['added_at', 'ASC']]
      });

      // Calculate totals
      let totalItems = 0;
      let totalAmount = 0;

      const items = cartItems.map(item => {
        const itemTotal = parseFloat(item.product.price) * item.quantity;
        totalItems += item.quantity;
        totalAmount += itemTotal;

        return {
          id: item.id,
          product: item.product,
          quantity: item.quantity,
          unit_price: parseFloat(item.product.price),
          total_price: itemTotal,
          added_at: item.added_at
        };
      });

      return {
        items,
        totalItems,
        totalAmount: parseFloat(totalAmount.toFixed(2))
      };
    } catch (error) {
      logger.error('Error in getCart:', error);
      throw error;
    }
  }

  // Clear user's cart
  static async clearCart(userId) {
    try {
      const deleted = await Cart.destroy({
        where: { user_id: userId }
      });

      if (deleted) {
        logger.logUserAction(userId, 'cart_clear');
      }

      return deleted;
    } catch (error) {
      logger.error('Error in clearCart:', error);
      throw error;
    }
  }

  // Get cart item count
  static async getCartItemCount(userId) {
    try {
      const count = await Cart.sum('quantity', {
        where: { user_id: userId }
      });

      return count || 0;
    } catch (error) {
      logger.error('Error in getCartItemCount:', error);
      return 0;
    }
  }

  // Validate cart before checkout
  static async validateCart(userId) {
    try {
      const cart = await this.getCart(userId);
      const errors = [];

      if (cart.items.length === 0) {
        errors.push('Cart is empty');
        return { valid: false, errors };
      }

      for (const item of cart.items) {
        const product = item.product;

        // Check if product is still active
        if (!product.is_active) {
          errors.push(`Product "${product.name}" is no longer available`);
          continue;
        }

        // Check stock availability
        if (product.stock_quantity < item.quantity) {
          errors.push(`Insufficient stock for "${product.name}". Available: ${product.stock_quantity}`);
        }

        // Check min/max quantities
        if (item.quantity < product.min_order_quantity) {
          errors.push(`Minimum order quantity for "${product.name}" is ${product.min_order_quantity}`);
        }

        if (item.quantity > product.max_order_quantity) {
          errors.push(`Maximum order quantity for "${product.name}" is ${product.max_order_quantity}`);
        }
      }

      return {
        valid: errors.length === 0,
        errors,
        cart: errors.length === 0 ? cart : null
      };
    } catch (error) {
      logger.error('Error in validateCart:', error);
      throw error;
    }
  }

  // Get cart summary for checkout
  static async getCartSummary(userId) {
    try {
      const validation = await this.validateCart(userId);
      
      if (!validation.valid) {
        return {
          valid: false,
          errors: validation.errors
        };
      }

      const cart = validation.cart;
      
      return {
        valid: true,
        items: cart.items,
        summary: {
          totalItems: cart.totalItems,
          subtotal: cart.totalAmount,
          total: cart.totalAmount // Add taxes/fees here if needed
        }
      };
    } catch (error) {
      logger.error('Error in getCartSummary:', error);
      throw error;
    }
  }
}

module.exports = CartController;