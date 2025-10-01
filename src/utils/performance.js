// Performance optimization utilities for fast bot responses

class PerformanceOptimizer {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 30 * 1000; // 30 seconds cache
    this.requestQueue = new Map(); // Queue to prevent duplicate requests
    this.rateLimiter = new Map(); // Rate limiter for users
  }

  // Immediate callback answer for better UX - Enhanced version
  static async immediateAnswer(ctx, text = '') {
    try {
      if (ctx.callbackQuery) {
        // Answer immediately without waiting
        ctx.answerCbQuery(text).catch(() => {});
        // Don't await - let it run in background for faster response
      }
    } catch (error) {
      // Ignore callback answer errors silently
    }
  }

  // Prevent duplicate requests from same user
  static async preventDuplicateRequest(userId, action, operation) {
    const key = `${userId}_${action}`;
    
    if (this.requestQueue && this.requestQueue.has(key)) {
      return null; // Request already in progress
    }
    
    if (!this.requestQueue) this.requestQueue = new Map();
    this.requestQueue.set(key, true);
    
    try {
      const result = await operation();
      return result;
    } finally {
      this.requestQueue.delete(key);
    }
  }

  // Fast response wrapper
  static async fastResponse(ctx, operation) {
    // Answer callback immediately
    this.immediateAnswer(ctx);
    
    // Execute operation without blocking
    return await operation();
  }

  // Cache frequently used data
  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  getCache(key) {
    const cached = this.cache.get(key);
    if (!cached) return null;
    
    if (Date.now() - cached.timestamp > this.cacheTimeout) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data;
  }

  // Clean old cache entries
  cleanCache() {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.cacheTimeout) {
        this.cache.delete(key);
      }
    }
  }

  // Optimize database queries with caching
  async cachedQuery(key, queryFunction) {
    const cached = this.getCache(key);
    if (cached) return cached;
    
    const result = await queryFunction();
    this.setCache(key, result);
    return result;
  }

  // Batch multiple operations
  static async batchOperations(operations) {
    return await Promise.all(operations);
  }

  // Debounce function for rapid clicks - Enhanced
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Throttle function for rate limiting
  static throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Preload commonly used data
  static async preloadData() {
    try {
      // Preload categories and basic stats
      const ProductController = require('../controllers/ProductController');
      const AdminController = require('../controllers/AdminController');
      
      // Cache common data
      if (performanceOptimizer) {
        performanceOptimizer.setCache('categories', await ProductController.getCategories());
        performanceOptimizer.setCache('basic_stats', await AdminController.getBasicStats());
      }
    } catch (error) {
      // Silently fail - preloading is not critical
    }
  }
}

// Global performance optimizer instance
const performanceOptimizer = new PerformanceOptimizer();

// Clean cache every 5 minutes
setInterval(() => {
  performanceOptimizer.cleanCache();
}, 5 * 60 * 1000);

module.exports = {
  PerformanceOptimizer,
  performanceOptimizer
};