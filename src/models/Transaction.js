const { DataTypes } = require('sequelize');
const { sequelize } = require('./database');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  type: {
    type: DataTypes.ENUM(
      'deposit', 
      'withdrawal', 
      'purchase', 
      'refund', 
      'referral_bonus',
      'admin_adjustment'
    ),
    allowNull: false,
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  currency: {
    type: DataTypes.ENUM('USD', 'BTC', 'ETH', 'USDT'),
    defaultValue: 'USD',
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'cancelled'),
    defaultValue: 'pending',
  },
  payment_method: {
    type: DataTypes.ENUM('balance', 'bitcoin', 'ethereum', 'usdt'),
    allowNull: true,
  },
  transaction_hash: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  payment_address: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Orders',
      key: 'id',
    },
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  processed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'transactions',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['type']
    },
    {
      fields: ['status']
    },
    {
      fields: ['transaction_hash']
    }
  ]
});

module.exports = Transaction;