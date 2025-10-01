const { DataTypes } = require('sequelize');
const { sequelize } = require('./database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  order_number: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  status: {
    type: DataTypes.ENUM(
      'pending', 
      'paid', 
      'processing', 
      'completed', 
      'cancelled', 
      'refunded'
    ),
    defaultValue: 'pending',
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  currency: {
    type: DataTypes.ENUM('USD', 'BTC', 'ETH', 'USDT'),
    defaultValue: 'USD',
  },
  payment_method: {
    type: DataTypes.ENUM('balance', 'bitcoin', 'ethereum', 'usdt'),
    allowNull: true,
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'failed', 'expired'),
    defaultValue: 'pending',
  },
  payment_address: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  payment_amount: {
    type: DataTypes.DECIMAL(18, 8),
    allowNull: true,
  },
  transaction_hash: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  delivery_data: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'orders',
  indexes: [
    {
      unique: true,
      fields: ['order_number']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['payment_status']
    }
  ]
});

module.exports = Order;