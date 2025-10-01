const { DataTypes } = require('sequelize');
const { sequelize } = require('./database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  category: {
    type: DataTypes.ENUM(
      'phone_numbers', 
      'instagram_accounts', 
      'whatsapp_accounts', 
      'google_accounts',
      'facebook_accounts',
      'twitter_accounts',
      'discord_accounts',
      'other'
    ),
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  currency: {
    type: DataTypes.ENUM('USD', 'BTC', 'ETH', 'USDT'),
    defaultValue: 'USD',
  },
  stock_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  country: {
    type: DataTypes.STRING,
    allowNull: true, // For phone numbers
  },
  provider: {
    type: DataTypes.STRING,
    allowNull: true, // For phone numbers
  },
  account_type: {
    type: DataTypes.STRING,
    allowNull: true, // For social media accounts (aged, fresh, etc.)
  },
  followers_count: {
    type: DataTypes.INTEGER,
    allowNull: true, // For social media accounts
  },
  verification_status: {
    type: DataTypes.ENUM('verified', 'unverified', 'partial'),
    allowNull: true,
  },
  auto_delivery: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  delivery_time: {
    type: DataTypes.INTEGER, // in minutes
    defaultValue: 0, // instant
  },
  min_order_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  max_order_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
  },
  tags: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  specifications: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
}, {
  tableName: 'products',
  indexes: [
    {
      fields: ['category']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['price']
    }
  ]
});

module.exports = Product;