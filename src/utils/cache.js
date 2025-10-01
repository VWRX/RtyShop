// Advanced caching system for ultra-fast bot responses

class BotCache {
  constructor() {
    this.keyboardCache = new Map();
    this.messageCache = new Map();
    this.userDataCache = new Map();
    this.productCache = new Map();
    this.cacheHits = 0;
    this.cacheMisses = 0;
  }

  // Cache frequently used keyboards
  cacheKeyboard(key, keyboard) {
    this.keyboardCache.set(key, {
      data: keyboard,
      timestamp: Date.now()
    });
  }

  getKeyboard(key) {
    const cached = this.keyboardCache.get(key);
    if (cached && (Date.now() - cached.timestamp < 60000)) { // 1 minute cache
      this.cacheHits++;
      return cached.data;
    }
    this.cacheMisses++;
    return null;
  }

  // Cache formatted messages
  cacheMessage(key, message) {
    this.messageCache.set(key, {
      data: message,
      timestamp: Date.now()
    });
  }

  getMessage(key) {
    const cached = this.messageCache.get(key);
    if (cached && (Date.now() - cached.timestamp < 30000)) { // 30 seconds cache
      this.cacheHits++;
      return cached.data;
    }
    this.cacheMisses++;
    return null;
  }

  // Cache user data for faster access
  cacheUserData(userId, userData) {
    this.userDataCache.set(userId, {
      data: userData,
      timestamp: Date.now()
    });
  }

  getUserData(userId) {
    const cached = this.userDataCache.get(userId);
    if (cached && (Date.now() - cached.timestamp < 10000)) { // 10 seconds cache
      this.cacheHits++;
      return cached.data;
    }
    this.cacheMisses++;
    return null;
  }

  // Cache product data
  cacheProduct(productId, productData) {
    this.productCache.set(productId, {
      data: productData,
      timestamp: Date.now()
    });
  }

  getProduct(productId) {
    const cached = this.productCache.get(productId);
    if (cached && (Date.now() - cached.timestamp < 60000)) { // 1 minute cache
      this.cacheHits++;
      return cached.data;
    }
    this.cacheMisses++;
    return null;
  }

  // Clear expired cache entries
  clearExpired() {
    const now = Date.now();
    
    // Clear keyboard cache (1 minute)
    for (const [key, value] of this.keyboardCache.entries()) {
      if (now - value.timestamp > 60000) {
        this.keyboardCache.delete(key);
      }
    }
    
    // Clear message cache (30 seconds)
    for (const [key, value] of this.messageCache.entries()) {
      if (now - value.timestamp > 30000) {
        this.messageCache.delete(key);
      }
    }
    
    // Clear user data cache (10 seconds)
    for (const [key, value] of this.userDataCache.entries()) {
      if (now - value.timestamp > 10000) {
        this.userDataCache.delete(key);
      }
    }
    
    // Clear product cache (1 minute)
    for (const [key, value] of this.productCache.entries()) {
      if (now - value.timestamp > 60000) {
        this.productCache.delete(key);
      }
    }
  }

  // Get cache statistics
  getStats() {
    return {
      keyboardCacheSize: this.keyboardCache.size,
      messageCacheSize: this.messageCache.size,
      userDataCacheSize: this.userDataCache.size,
      productCacheSize: this.productCache.size,
      cacheHits: this.cacheHits,
      cacheMisses: this.cacheMisses,
      hitRatio: this.cacheHits / (this.cacheHits + this.cacheMisses) || 0
    };
  }

  // Clear all caches
  clearAll() {
    this.keyboardCache.clear();
    this.messageCache.clear();
    this.userDataCache.clear();
    this.productCache.clear();
    this.cacheHits = 0;
    this.cacheMisses = 0;
  }
}

// Global cache instance
const botCache = new BotCache();

// Clear expired cache every 30 seconds
setInterval(() => {
  botCache.clearExpired();
}, 30000);

// Log cache stats every 5 minutes (optional)
setInterval(() => {
  const stats = botCache.getStats();
  if (stats.cacheHits + stats.cacheMisses > 0) {
    console.log(`⚡ Cache Stats: ${Math.round(stats.hitRatio * 100)}% hit ratio, ${stats.cacheHits} hits, ${stats.cacheMisses} misses`);
  }
}, 300000);

module.exports = {
  BotCache,
  botCache
};