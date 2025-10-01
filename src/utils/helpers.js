const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const CurrencyService = require('../services/CurrencyService');

class Helpers {
  constructor() {
    this.currencyService = new CurrencyService();
  }

  // Format price with currency symbol using CurrencyService
  static formatPrice(amount, currency = 'USD') {
    const currencyService = new CurrencyService();
    return currencyService.formatPrice(amount, currency);
  }

  // Convert between currencies
  static convertCurrency(amount, fromCurrency, toCurrency) {
    const currencyService = new CurrencyService();
    return currencyService.convertCurrency(amount, fromCurrency, toCurrency);
  }

  // Get currency symbol
  static getCurrencySymbol(currency) {
    const currencyService = new CurrencyService();
    return currencyService.getCurrencySymbol(currency);
  }

  // Get all available currencies
  static getAllCurrencies() {
    const currencyService = new CurrencyService();
    return currencyService.getAllCurrencies();
  }

  // Get popular currencies
  static getPopularCurrencies() {
    const currencyService = new CurrencyService();
    return currencyService.getPopularCurrencies();
  }

  // Get regional currencies
  static getRegionalCurrencies(region) {
    const currencyService = new CurrencyService();
    return currencyService.getRegionalCurrencies(region);
  }

  // Validate currency
  static isValidCurrency(currency) {
    const currencyService = new CurrencyService();
    return currencyService.isValidCurrency(currency);
  }

  // Convert USD to RUB (legacy compatibility)
  static convertToRubles(usdPrice) {
    return this.convertCurrency(usdPrice, 'USD', 'RUB');
  }

  // Convert RUB to USD (legacy compatibility)
  static convertToUSD(rubPrice) {
    return this.convertCurrency(rubPrice, 'RUB', 'USD');
  }

  // Format date
  static formatDate(date, format = 'YYYY-MM-DD HH:mm') {
    return moment(date).format(format);
  }

  // Generate unique order number
  static generateOrderNumber() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ORD-${timestamp}-${random}`;
  }

  // Generate referral code
  static generateReferralCode(userId) {
    const hash = crypto.createHash('md5').update(`${userId}-${Date.now()}`).digest('hex');
    return hash.substring(0, 8).toUpperCase();
  }

  // Generate payment address (placeholder - replace with actual crypto API)
  static generatePaymentAddress(currency) {
    const addresses = {
      bitcoin: process.env.BITCOIN_WALLET || '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
      ethereum: process.env.ETHEREUM_WALLET || '0x742D35Cc6630C0532c274CF522D5F95e672d8a20',
      usdt: process.env.USDT_WALLET || 'TQn9Y2khEsLMM2fV3sRUvMbynPbQ0Zv6d8'
    };

    return addresses[currency] || addresses.bitcoin;
  }

  // Calculate crypto amount based on USD price
  static async calculateCryptoAmount(usdAmount, currency) {
    // This is a placeholder - in production, use real crypto price APIs
    const rates = {
      BTC: 45000, // Bitcoin price in USD
      ETH: 3000,  // Ethereum price in USD
      USDT: 1     // USDT is stable at $1
    };

    const rate = rates[currency] || 1;
    return (parseFloat(usdAmount) / rate).toFixed(8);
  }

  // Validate crypto transaction (placeholder)
  static async validateTransaction(txHash, currency, expectedAmount) {
    // In production, use blockchain APIs to validate transactions
    // This is a placeholder that simulates validation
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate 90% success rate
        resolve(Math.random() > 0.1);
      }, 2000);
    });
  }

  // Generate QR code for payment
  static async generateQRCode(data) {
    try {
      const QRCode = require('qrcode');
      return await QRCode.toDataURL(data);
    } catch (error) {
      console.error('QR Code generation error:', error);
      return null;
    }
  }

  // Truncate text
  static truncateText(text, maxLength = 50) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  // Escape markdown
  static escapeMarkdown(text) {
    return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, '\\$&');
  }

  // Format product info
  static formatProductInfo(product, userCurrency = 'USD') {
    let info = `📦 ${product.name}\n`;
    info += `💰 Price: ${this.formatPrice(product.price, userCurrency)}\n`;
    info += `📊 Stock: ${product.stock_quantity}\n`;
    info += `📂 Category: ${product.category.replace('_', ' ')}\n`;
    
    if (product.description) {
      info += `📝 Description: ${this.truncateText(product.description, 100)}\n`;
    }
    
    if (product.country) {
      info += `🌍 Country: ${product.country}\n`;
    }
    
    if (product.verification_status) {
      const statusEmoji = product.verification_status === 'verified' ? '✅' : '⚠️';
      info += `${statusEmoji} Status: ${product.verification_status}\n`;
    }

    return info;
  }

  // Format order info
  static formatOrderInfo(order, userCurrency = 'USD') {
    const statusEmojis = {
      pending: '⏳',
      paid: '💳',
      processing: '⚙️',
      completed: '✅',
      cancelled: '❌',
      refunded: '↩️'
    };

    let info = `📋 Order #${order.order_number}\n`;
    info += `${statusEmojis[order.status]} Status: ${order.status.toUpperCase()}\n`;
    info += `💰 Total: ${this.formatPrice(order.total_amount, userCurrency)}\n`;
    info += `📅 Created: ${this.formatDate(order.created_at)}\n`;
    
    if (order.completed_at) {
      info += `✅ Completed: ${this.formatDate(order.completed_at)}\n`;
    }

    return info;
  }

  // Validate email
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate crypto address (basic validation)
  static isValidCryptoAddress(address, currency) {
    const patterns = {
      bitcoin: /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/,
      ethereum: /^0x[a-fA-F0-9]{40}$/,
      usdt: /^T[a-zA-Z0-9]{33}$/
    };

    const pattern = patterns[currency.toLowerCase()];
    return pattern ? pattern.test(address) : false;
  }

  // Sleep function
  static sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Generate secure random string
  static generateSecureRandom(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  // Hash string
  static hashString(str) {
    return crypto.createHash('sha256').update(str).digest('hex');
  }

  // Calculate pagination
  static calculatePagination(total, page = 1, limit = 10) {
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    
    return {
      page,
      limit,
      offset,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    };
  }
}

module.exports = Helpers;