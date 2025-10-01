const { sequelize, testConnection } = require('./database');
const User = require('./User');
const Product = require('./Product');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Transaction = require('./Transaction');
const Cart = require('./Cart');
const ProductStock = require('./ProductStock');

// Define associations
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Transaction, { foreignKey: 'user_id', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Cart, { foreignKey: 'user_id', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Product, { foreignKey: 'created_by', as: 'createdProducts' });
Product.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

User.hasMany(ProductStock, { foreignKey: 'added_by', as: 'addedStock' });
ProductStock.belongsTo(User, { foreignKey: 'added_by', as: 'addedBy' });

// Referral relationships
User.hasMany(User, { foreignKey: 'referred_by', as: 'referrals' });
User.belongsTo(User, { foreignKey: 'referred_by', as: 'referrer' });

Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'orderItems' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(Cart, { foreignKey: 'product_id', as: 'cartItems' });
Cart.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(ProductStock, { foreignKey: 'product_id', as: 'stock' });
ProductStock.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Order.hasMany(Transaction, { foreignKey: 'order_id', as: 'transactions' });
Transaction.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Order.hasMany(ProductStock, { foreignKey: 'used_in_order_id', as: 'usedStock' });
ProductStock.belongsTo(Order, { foreignKey: 'used_in_order_id', as: 'usedInOrder' });

// Sync database
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('✅ Database synchronized successfully');
  } catch (error) {
    console.error('❌ Database synchronization failed:', error);
  }
};

module.exports = {
  sequelize,
  testConnection,
  User,
  Product,
  Order,
  OrderItem,
  Transaction,
  Cart,
  ProductStock,
  syncDatabase,
};