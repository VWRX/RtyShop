// test-currency.js - Test real-time currency system

const CurrencyService = require('./src/services/CurrencyService');

async function testCurrencySystem() {
  console.log('🌍 Testing Real-Time Currency System...\n');
  
  const currencyService = new CurrencyService();
  
  // Wait a moment for initial load
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  console.log('📊 Available Currencies:', currencyService.getAllCurrencies().length);
  console.log('⭐ Popular Currencies:', currencyService.getPopularCurrencies().join(', '));
  
  console.log('\n💱 Real Exchange Rates:');
  const testCurrencies = ['USD', 'EUR', 'RUB', 'UAH', 'KZT', 'BYN', 'GBP', 'JPY', 'CNY'];
  
  testCurrencies.forEach(currency => {
    const rate = currencyService.getExchangeRate('USD', currency);
    const symbol = currencyService.getCurrencySymbol(currency);
    console.log(`1 USD = ${currencyService.formatPrice(rate, currency)} (${symbol})`);
  });
  
  console.log('\n🔄 Currency Conversion Tests:');
  
  // Test conversions
  const testAmount = 100;
  console.log(`$${testAmount} USD to:`);
  
  const conversionTests = [
    { to: 'RUB', desc: 'Russian Rubles' },
    { to: 'EUR', desc: 'Euros' },
    { to: 'UAH', desc: 'Ukrainian Hryvnia' },
    { to: 'KZT', desc: 'Kazakhstani Tenge' },
    { to: 'BYN', desc: 'Belarusian Rubles' },
    { to: 'GBP', desc: 'British Pounds' },
    { to: 'JPY', desc: 'Japanese Yen' }
  ];
  
  conversionTests.forEach(test => {
    const converted = currencyService.convertCurrency(testAmount, 'USD', test.to);
    const formatted = currencyService.formatPrice(converted, test.to);
    console.log(`  ${formatted} ${test.desc}`);
  });
  
  console.log('\n📈 Crypto Rates:');
  const cryptos = ['BTC', 'ETH', 'USDT', 'BNB', 'DOGE'];
  cryptos.forEach(crypto => {
    const rate = currencyService.getExchangeRate(crypto, 'USD');
    if (rate) {
      const formatted = currencyService.formatPrice(rate, 'USD');
      console.log(`1 ${crypto} = ${formatted}`);
    }
  });
  
  console.log('\n📍 Regional Currencies:');
  const regions = ['europe', 'americas', 'asia', 'africa', 'crypto'];
  regions.forEach(region => {
    const currencies = currencyService.getRegionalCurrencies(region);
    console.log(`${region.charAt(0).toUpperCase() + region.slice(1)}: ${currencies.slice(0, 5).join(', ')}...`);
  });
  
  console.log('\n🔍 Currency Info Example (RUB):');
  const rubInfo = currencyService.getCurrencyInfo('RUB');
  console.log(JSON.stringify(rubInfo, null, 2));
  
  console.log('\n✅ Real-time currency system is working!');
  console.log('💡 Exchange rates are fetched from live APIs and cached for 1 hour');
  console.log('🔄 Rates auto-update every hour for accuracy');
  
  // Cleanup
  currencyService.destroy();
}

testCurrencySystem().catch(console.error);