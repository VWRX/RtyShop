const { DataTypes } = require('sequelize');
const { sequelize } = require('./database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  telegram_id: {
    type: DataTypes.BIGINT,
    unique: true,
    allowNull: false,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  first_name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  last_name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  balance: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  is_admin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  is_banned: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  referral_code: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true,
  },
  referred_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  total_spent: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  total_earned: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  last_activity: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'en',
  },
  preferred_currency: {
    type: DataTypes.STRING,
    defaultValue: 'USD',
    validate: {
      isIn: [['USD', 'EUR', 'RUB', 'UAH', 'KZT', 'BYN', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'BRL', 'MXN', 'TRY', 'PLN', 'CZK', 'HUF', 'SEK', 'NOK', 'DKK', 'CHF', 'AED', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR', 'JOD', 'LBP', 'EGP', 'MAD', 'DZD', 'TND', 'ZAR', 'NGN', 'KES', 'GHS', 'UGX', 'ETB', 'XOF', 'XAF', 'MZN', 'AOA', 'BWP', 'SZL', 'LSL', 'NAD', 'MWK', 'ZMW', 'MUR', 'SCR', 'MGA', 'KMF', 'DJF', 'SOS', 'ERN', 'STN', 'CVE', 'GMD', 'GNF', 'LRD', 'SLE', 'SLL', 'CDF', 'BIF', 'RWF', 'TZS', 'THB', 'VND', 'LAK', 'KHR', 'MYR', 'SGD', 'IDR', 'PHP', 'BND', 'MMK', 'LKR', 'NPR', 'BTN', 'BDT', 'PKR', 'AFN', 'IRR', 'IQD', 'SYP', 'YER', 'GEL', 'AMD', 'AZN', 'TMT', 'UZS', 'TJS', 'KGS', 'MNT', 'KRW', 'KPW', 'HKD', 'MOP', 'TWD', 'UYU', 'ARS', 'CLP', 'COP', 'PEN', 'BOB', 'PYG', 'VES', 'GYD', 'SRD', 'TTD', 'JMD', 'BBD', 'BSD', 'BZD', 'GTQ', 'HNL', 'NIO', 'CRC', 'PAB', 'DOP', 'HTG', 'CUP', 'XCD', 'AWG', 'ANG', 'KYD', 'BMD', 'FKP', 'GIP', 'SHP', 'JEP', 'GGP', 'IMP', 'FJD', 'PGK', 'SBD', 'VUV', 'NCL', 'XPF', 'WST', 'TOP', 'KID', 'TVD', 'NRU', 'CKD', 'NZD', 'BTC', 'ETH', 'USDT', 'USDC', 'BNB', 'XRP', 'ADA', 'SOL', 'DOGE', 'DOT', 'MATIC', 'AVAX', 'SHIB', 'LTC', 'ATOM', 'UNI', 'LINK', 'BCH', 'XLM', 'ALGO', 'VET', 'FIL', 'ICP', 'THETA', 'TRX', 'ETC', 'XMR', 'XTZ', 'EGLD', 'FTM', 'SAND', 'MANA', 'CRO', 'NEAR', 'FLOW', 'APE', 'CHZ', 'ENJ', 'GALA', 'LRC', 'IMX', 'AXS', 'ROSE', 'ONE', 'HBAR', 'XEC', 'ZEC', 'DASH', 'QTUM', 'WAVES', 'ZIL', 'ICX', 'ONT', 'ZEN', 'DGB', 'RVN', 'SC', 'STORJ', 'BAT', 'REP', 'ZRX', 'KNC', 'COMP', 'YFI', 'SUSHI', 'CRV', 'SNX', 'UMA', 'BAL', 'AAVE', 'MKR', 'RUNE', 'KAVA', 'BNT', 'KSM', 'OCEAN', 'REN', 'LPT', 'NMR', 'GRT', 'SKL', 'NU', 'BAND', 'ALPHA', 'PERP', 'RARI', 'BADGER', 'FXS', 'TRIBE', 'OXT', 'NKN', 'CTSI', 'FORTH', 'BTRST', 'REQ', 'WBTC']]
    }
  },
}, {
  tableName: 'users',
  indexes: [
    {
      unique: true,
      fields: ['telegram_id']
    },
    {
      unique: true,
      fields: ['referral_code']
    }
  ]
});

module.exports = User;