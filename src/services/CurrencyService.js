const logger = require('../utils/logger');
const https = require('https');
const fs = require('fs');
const path = require('path');

class CurrencyService {
  constructor() {
    // Cache file for exchange rates
    this.cacheFile = path.join(__dirname, '../../cache/exchange_rates.json');
    this.cacheDir = path.dirname(this.cacheFile);
    
    // Ensure cache directory exists
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
    
    // Cache duration: 1 hour (3600000 ms)
    this.cacheDuration = 3600000;
    
    // Fallback exchange rates (used if API fails)
    this.fallbackRates = {
      'USD': 1.00,     // Base currency
      'EUR': 0.92,     // Euro
      'RUB': 95.50,    // Russian Ruble
      'UAH': 37.20,    // Ukrainian Hryvnia
      'KZT': 455.00,   // Kazakhstani Tenge
      'BYN': 2.58,     // Belarusian Ruble
      'GBP': 0.79,     // British Pound
      'CAD': 1.35,     // Canadian Dollar
      'AUD': 1.52,     // Australian Dollar
      'JPY': 149.50,   // Japanese Yen
      'CNY': 7.23,     // Chinese Yuan
      'INR': 83.25,    // Indian Rupee
      'BRL': 5.15,     // Brazilian Real
      'CHF': 0.88,     // Swiss Franc
      'TRY': 29.50,    // Turkish Lira
      'PLN': 4.35,     // Polish Zloty
      'CZK': 22.80,    // Czech Koruna
      'SEK': 10.85,    // Swedish Krona
      'NOK': 10.65,    // Norwegian Krone
      'DKK': 6.85,     // Danish Krone
      'HUF': 360.00,   // Hungarian Forint
      'AED': 3.67,     // UAE Dirham
      'SAR': 3.75,     // Saudi Riyal
      'THB': 35.80,    // Thai Baht
      'VND': 24350.00, // Vietnamese Dong
      'MYR': 4.68,     // Malaysian Ringgit
      'SGD': 1.35,     // Singapore Dollar
      'IDR': 15850.00, // Indonesian Rupiah
      'PHP': 56.50,    // Philippine Peso
      'KRW': 1335.00,  // South Korean Won
      'HKD': 7.82,     // Hong Kong Dollar
      'TWD': 31.85,    // New Taiwan Dollar
      'ZAR': 18.95,    // South African Rand
      'NGN': 775.00,   // Nigerian Naira
      'EGP': 30.90,    // Egyptian Pound
      'QAR': 3.64,     // Qatari Riyal
      'KWD': 0.31,     // Kuwaiti Dinar
      'BHD': 0.38,     // Bahraini Dinar
      'OMR': 0.38,     // Omani Rial
      'JOD': 0.71,     // Jordanian Dinar
      // Crypto (updated less frequently)
      'BTC': 0.000023, // Bitcoin
      'ETH': 0.00041,  // Ethereum
      'USDT': 1.00,    // Tether
      'USDC': 1.00,    // USD Coin
      'BNB': 0.0041,   // Binance Coin
      'XRP': 1.85,     // Ripple
      'ADA': 2.50,     // Cardano
      'SOL': 0.0098,   // Solana
      'DOGE': 11.24,   // Dogecoin
      'DOT': 0.195,    // Polkadot
      'MATIC': 1.12,   // Polygon
      'AVAX': 0.0275,  // Avalanche
      'SHIB': 41667,   // Shiba Inu
      'LTC': 0.014,    // Litecoin
      'ATOM': 0.108,   // Cosmos
      'UNI': 0.175,    // Uniswap
      'LINK': 0.069,   // Chainlink
      'BCH': 0.0042,   // Bitcoin Cash
      'XLM': 8.33,     // Stellar
      'ALGO': 5.88,    // Algorand
      'VET': 40.0,     // VeChain
      'FIL': 0.236,    // Filecoin
      'ICP': 0.208,    // Internet Computer
      'TRX': 10.2,     // TRON
      'XMR': 0.0067    // Monero
    };
    
    // Current exchange rates (loaded from cache or API)
    this.exchangeRates = { ...this.fallbackRates };
    
    // Currency symbols
    this.currencySymbols = {
      'USD': '$', 'EUR': '€', 'RUB': '₽', 'UAH': '₴', 'KZT': '₸', 'BYN': 'Br',
      'GBP': '£', 'CAD': 'C$', 'AUD': 'A$', 'JPY': '¥', 'CNY': '¥', 'INR': '₹',
      'BRL': 'R$', 'MXN': '$', 'TRY': '₺', 'PLN': 'zł', 'CZK': 'Kč', 'HUF': 'Ft',
      'SEK': 'kr', 'NOK': 'kr', 'DKK': 'kr', 'CHF': 'CHF', 'AED': 'د.إ', 'SAR': '﷼',
      'QAR': 'ر.ق', 'KWD': 'د.ك', 'BHD': '.د.ب', 'OMR': 'ر.ع.', 'JOD': 'د.ا',
      'LBP': 'ل.ل', 'EGP': 'ج.م', 'MAD': 'د.م.', 'DZD': 'د.ج', 'TND': 'د.ت',
      'ZAR': 'R', 'NGN': '₦', 'KES': 'KSh', 'GHS': '₵', 'UGX': 'USh', 'ETB': 'Br',
      'THB': '฿', 'VND': '₫', 'LAK': '₭', 'KHR': '៛', 'MYR': 'RM', 'SGD': '$',
      'IDR': 'Rp', 'PHP': '₱', 'BND': '$', 'MMK': 'K', 'LKR': '₨', 'NPR': '₨',
      'BTN': 'Nu.', 'BDT': '৳', 'PKR': '₨', 'AFN': '؋', 'IRR': '﷼', 'IQD': 'ع.د',
      'SYP': '£', 'YER': '﷼', 'GEL': '₾', 'AMD': '֏', 'AZN': '₼', 'TMT': 'T',
      'UZS': 'лв', 'TJS': 'SM', 'KGS': 'лв', 'MNT': '₮', 'KRW': '₩', 'KPW': '₩',
      'HKD': '$', 'MOP': 'MOP$', 'TWD': 'NT$', 'BTC': '₿', 'ETH': 'Ξ', 'USDT': '₮'
    };
    
    // Popular currencies for quick access
    this.popularCurrencies = [
      'USD', 'EUR', 'RUB', 'UAH', 'KZT', 'BYN', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR',
      'BRL', 'MXN', 'TRY', 'PLN', 'CZK', 'AED', 'SAR', 'ZAR', 'NGN', 'KES', 'THB',
      'VND', 'MYR', 'SGD', 'IDR', 'PHP', 'KRW', 'HKD', 'TWD'
    ];
    
    // Load cached rates on initialization
    this.loadCachedRates();
    
    // Update rates every hour
    this.updateRatesInterval = setInterval(() => {
      this.updateExchangeRates();
    }, this.cacheDuration);
    
    // Initial rate update
    this.updateExchangeRates();
  }

  // Load cached exchange rates
  loadCachedRates() {
    try {
      if (fs.existsSync(this.cacheFile)) {
        const cacheData = JSON.parse(fs.readFileSync(this.cacheFile, 'utf8'));
        const now = Date.now();
        
        // Check if cache is still valid
        if (cacheData.timestamp && (now - cacheData.timestamp) < this.cacheDuration) {
          this.exchangeRates = { ...this.fallbackRates, ...cacheData.rates };
          logger.info(`✅ Loaded cached exchange rates (${Object.keys(cacheData.rates).length} currencies)`);
          return;
        }
      }
    } catch (error) {
      logger.error('Error loading cached rates:', error);
    }
  }

  // Save exchange rates to cache
  saveCachedRates(rates) {
    try {
      const cacheData = {
        timestamp: Date.now(),
        rates: rates,
        source: 'exchangerate-api.com'
      };
      fs.writeFileSync(this.cacheFile, JSON.stringify(cacheData, null, 2));
      logger.info('💾 Exchange rates cached successfully');
    } catch (error) {
      logger.error('Error saving cached rates:', error);
    }
  }

  // Fetch real exchange rates from API
  async updateExchangeRates() {
    try {
      logger.info('🔄 Updating exchange rates from API...');
      
      // Primary API: exchangerate-api.com (free tier: 1500 requests/month)
      const rates = await this.fetchFromExchangeRateAPI();
      
      if (rates && Object.keys(rates).length > 50) {
        this.exchangeRates = { ...this.fallbackRates, ...rates };
        this.saveCachedRates(rates);
        logger.info(`✅ Updated ${Object.keys(rates).length} exchange rates`);
        return true;
      }
      
      // Fallback: try alternative API
      logger.warn('⚠️ Primary API failed, trying fallback...');
      const fallbackRates = await this.fetchFromFreeAPI();
      
      if (fallbackRates && Object.keys(fallbackRates).length > 30) {
        this.exchangeRates = { ...this.fallbackRates, ...fallbackRates };
        this.saveCachedRates(fallbackRates);
        logger.info(`✅ Updated ${Object.keys(fallbackRates).length} exchange rates (fallback)`);
        return true;
      }
      
      logger.warn('⚠️ All APIs failed, using cached/fallback rates');
      return false;
      
    } catch (error) {
      logger.error('❌ Error updating exchange rates:', error);
      return false;
    }
  }

  // Fetch from exchangerate-api.com
  async fetchFromExchangeRateAPI() {
    return new Promise((resolve) => {
      const url = 'https://api.exchangerate-api.com/v4/latest/USD';
      
      https.get(url, (res) => {
        let data = '';
        
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            if (response.rates) {
              logger.info('✅ Primary API response received');
              resolve(response.rates);
            } else {
              resolve(null);
            }
          } catch (error) {
            logger.error('Error parsing primary API response:', error);
            resolve(null);
          }
        });
      }).on('error', (error) => {
        logger.error('Primary API request error:', error);
        resolve(null);
      }).setTimeout(10000, () => {
        logger.error('Primary API timeout');
        resolve(null);
      });
    });
  }

  // Fetch from free API (fallback)
  async fetchFromFreeAPI() {
    return new Promise((resolve) => {
      const url = 'https://api.fxratesapi.com/latest?base=USD';
      
      https.get(url, (res) => {
        let data = '';
        
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            if (response.rates) {
              logger.info('✅ Fallback API response received');
              resolve(response.rates);
            } else {
              resolve(null);
            }
          } catch (error) {
            logger.error('Error parsing fallback API response:', error);
            resolve(null);
          }
        });
      }).on('error', (error) => {
        logger.error('Fallback API request error:', error);
        resolve(null);
      }).setTimeout(10000, () => {
        logger.error('Fallback API timeout');
        resolve(null);
      });
    });
  }

  // Get all available currencies
  getAllCurrencies() {
    return Object.keys(this.exchangeRates);
  }

  // Get popular currencies
  getPopularCurrencies() {
    return this.popularCurrencies;
  }

  // Get currency symbol
  getCurrencySymbol(currency) {
    return this.currencySymbols[currency] || currency;
  }

  // Convert amount from one currency to another
  convertCurrency(amount, fromCurrency, toCurrency) {
    try {
      if (!this.exchangeRates[fromCurrency] || !this.exchangeRates[toCurrency]) {
        logger.error(`Unsupported currency: ${fromCurrency} or ${toCurrency}`);
        return amount;
      }

      // Convert to USD first, then to target currency
      const usdAmount = parseFloat(amount) / this.exchangeRates[fromCurrency];
      const convertedAmount = usdAmount * this.exchangeRates[toCurrency];

      return parseFloat(convertedAmount.toFixed(8));
    } catch (error) {
      logger.error('Currency conversion error:', error);
      return amount;
    }
  }

  // Format price with currency symbol
  formatPrice(amount, currency = 'USD', showCode = false) {
    try {
      const symbol = this.getCurrencySymbol(currency);
      const formattedAmount = this.formatNumber(amount, currency);
      
      if (showCode) {
        return `${symbol}${formattedAmount} ${currency}`;
      }
      return `${symbol}${formattedAmount}`;
    } catch (error) {
      logger.error('Price formatting error:', error);
      return `${amount} ${currency}`;
    }
  }

  // Format number based on currency
  formatNumber(amount, currency) {
    const value = parseFloat(amount);
    
    // Special formatting for different currencies
    if (['JPY', 'KRW', 'VND', 'IDR', 'UGX', 'KHR', 'LAK', 'IRR', 'SYP', 'LBP', 'SLL', 'PYG', 'UZS', 'MNT', 'GNF', 'BIF', 'RWF', 'TZS', 'KMF', 'DJF', 'SOS'].includes(currency)) {
      // No decimal places for whole-number currencies
      return Math.round(value).toLocaleString();
    } else if (['BTC', 'ETH', 'XMR', 'LTC', 'BCH', 'DOGE', 'ADA', 'DOT', 'LINK', 'UNI', 'AAVE', 'COMP', 'YFI', 'MKR', 'SUSHI', 'CRV', 'SNX', 'UMA', 'BAL', 'RUNE', 'KAVA', 'BNT', 'KSM', 'OCEAN', 'REN', 'LPT', 'NMR', 'GRT', 'SKL', 'NU', 'BAND', 'ALPHA', 'PERP', 'RARI', 'BADGER', 'FXS', 'TRIBE', 'OXT', 'NKN', 'CTSI', 'FORTH', 'BTRST', 'REQ', 'WBTC'].includes(currency)) {
      // More decimal places for crypto
      return value.toFixed(8).replace(/\.?0+$/, '');
    } else if (['BHD', 'KWD', 'OMR', 'JOD'].includes(currency)) {
      // Three decimal places for high-value currencies
      return value.toFixed(3);
    } else {
      // Two decimal places for most currencies
      return value.toFixed(2);
    }
  }

  // Get exchange rate between two currencies
  getExchangeRate(fromCurrency, toCurrency) {
    try {
      if (!this.exchangeRates[fromCurrency] || !this.exchangeRates[toCurrency]) {
        return null;
      }
      
      const rate = this.exchangeRates[toCurrency] / this.exchangeRates[fromCurrency];
      return parseFloat(rate.toFixed(8));
    } catch (error) {
      logger.error('Exchange rate calculation error:', error);
      return null;
    }
  }

  // Get currency info
  getCurrencyInfo(currency) {
    return {
      code: currency,
      symbol: this.getCurrencySymbol(currency),
      rate: this.exchangeRates[currency],
      isPopular: this.popularCurrencies.includes(currency),
      isCrypto: ['BTC', 'ETH', 'USDT', 'USDC', 'BNB', 'XRP', 'ADA', 'SOL', 'DOGE', 'DOT', 'MATIC', 'AVAX', 'SHIB', 'LTC', 'ATOM', 'UNI', 'LINK', 'BCH', 'XLM', 'ALGO', 'VET', 'FIL', 'ICP', 'TRX', 'XMR'].includes(currency),
      lastUpdated: Date.now()
    };
  }

  // Validate currency code
  isValidCurrency(currency) {
    return this.exchangeRates.hasOwnProperty(currency);
  }

  // Get regional currencies
  getRegionalCurrencies(region) {
    const regions = {
      'europe': ['EUR', 'GBP', 'CHF', 'PLN', 'CZK', 'HUF', 'SEK', 'NOK', 'DKK', 'TRY', 'RUB', 'UAH', 'BYN'],
      'americas': ['USD', 'CAD', 'BRL', 'MXN', 'ARS', 'CLP', 'COP', 'PEN', 'UYU', 'BOB', 'PYG', 'VES'],
      'asia': ['JPY', 'CNY', 'KRW', 'INR', 'THB', 'VND', 'MYR', 'SGD', 'IDR', 'PHP', 'HKD', 'TWD', 'PKR', 'BDT', 'LKR', 'NPR', 'MMK', 'KHR', 'LAK'],
      'africa': ['ZAR', 'NGN', 'KES', 'GHS', 'UGX', 'ETB', 'EGP', 'MAD', 'DZD', 'TND'],
      'middle_east': ['AED', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR', 'JOD', 'LBP', 'IRR', 'IQD', 'SYP', 'YER'],
      'oceania': ['AUD', 'NZD', 'FJD'],
      'crypto': ['BTC', 'ETH', 'USDT', 'USDC', 'BNB', 'XRP', 'ADA', 'SOL', 'DOGE', 'DOT', 'MATIC', 'AVAX', 'SHIB', 'LTC', 'ATOM', 'UNI', 'LINK']
    };
    
    return regions[region] || [];
  }

  // Get real-time rate info
  getRateInfo() {
    return {
      lastUpdated: this.lastUpdate || Date.now(),
      source: 'exchangerate-api.com',
      currencies: Object.keys(this.exchangeRates).length,
      status: 'active'
    };
  }

  // Cleanup interval on destroy
  destroy() {
    if (this.updateRatesInterval) {
      clearInterval(this.updateRatesInterval);
    }
  }
}

module.exports = CurrencyService;