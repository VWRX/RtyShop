const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  formatTimestamp() {
    return new Date().toISOString();
  }

  writeLog(level, message, data = null) {
    const timestamp = this.formatTimestamp();
    const logEntry = {
      timestamp,
      level,
      message,
      data
    };

    const logString = JSON.stringify(logEntry) + '\n';
    
    // Write to console
    console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data || '');
    
    // Write to file
    const filename = `${new Date().toISOString().split('T')[0]}.log`;
    const logPath = path.join(this.logDir, filename);
    
    try {
      fs.appendFileSync(logPath, logString);
    } catch (error) {
      console.error('Failed to write log:', error);
    }
  }

  info(message, data = null) {
    this.writeLog('info', message, data);
  }

  warn(message, data = null) {
    this.writeLog('warn', message, data);
  }

  error(message, data = null) {
    this.writeLog('error', message, data);
  }

  debug(message, data = null) {
    this.writeLog('debug', message, data);
  }

  // Log user action
  logUserAction(userId, action, data = null) {
    this.info(`User ${userId} performed action: ${action}`, data);
  }

  // Log transaction
  logTransaction(userId, type, amount, data = null) {
    this.info(`Transaction: User ${userId} - ${type} - $${amount}`, data);
  }

  // Log admin action
  logAdminAction(adminId, action, data = null) {
    this.warn(`Admin ${adminId} performed action: ${action}`, data);
  }

  // Log payment
  logPayment(userId, orderId, amount, currency, status) {
    this.info(`Payment: User ${userId} - Order ${orderId} - ${amount} ${currency} - ${status}`);
  }

  // Log error with context
  logErrorWithContext(error, context = {}) {
    this.error(error.message, {
      stack: error.stack,
      context
    });
  }
}

module.exports = new Logger();