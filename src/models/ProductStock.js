const { DataTypes } = require('sequelize');
const { sequelize } = require('./database');

const ProductStock = sequelize.define('ProductStock', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Products',
      key: 'id',
    },
  },
  data: {
    type: DataTypes.JSON,
    allowNull: false, // Store actual account details, phone numbers, etc.
  },
  is_used: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  used_in_order_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Orders',
      key: 'id',
    },
  },
  used_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  added_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  quality_score: {
    type: DataTypes.INTEGER,
    defaultValue: 100, // 0-100 quality rating
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'product_stock',
  indexes: [
    {
      fields: ['product_id']
    },
    {
      fields: ['is_used']
    },
    {
      fields: ['used_in_order_id']
    }
  ]
});

module.exports = ProductStock;