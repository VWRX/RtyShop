const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

// Initialize SQLite database
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database', process.env.DB_NAME || 'shop_bot.db'),
  logging: false, // Set to console.log for debugging
  define: {
    timestamps: true,
    underscored: true,
  },
});

// Test database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
  }
};

module.exports = {
  sequelize,
  testConnection,
};