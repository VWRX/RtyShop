const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'telegram-shop-bot'
  });
});

// Start health check server if in production
if (process.env.NODE_ENV === 'production') {
  app.listen(port, () => {
    console.log(`🏥 Health check server running on port ${port}`);
  });
}

module.exports = app;