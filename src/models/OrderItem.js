const { DataTypes } = require('sequelize');
const { sequelize } = require('./database');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Orders',
      key: 'id',
    },
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Products',
      key: 'id',
    },
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  unit_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  total_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  product_data: {
    type: DataTypes.JSON,
    allowNull: true, // Store product snapshot at time of purchase
  },
  delivery_data: {
    type: DataTypes.JSON,
    allowNull: true, // Actual delivered items (accounts, numbers, etc.)
  },
  status: {
    type: DataTypes.ENUM('pending', 'delivered', 'failed'),
    defaultValue: 'pending',
  },
}, {
  tableName: 'order_items',
  indexes: [
    {
      fields: ['order_id']
    },
    {
      fields: ['product_id']
    }
  ]
});

module.exports = OrderItem;