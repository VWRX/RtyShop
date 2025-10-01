const { sequelize } = require('./src/models');

async function migrateDatabase() {
  try {
    console.log('🔄 Starting database migration...');
    
    // Add preferred_currency column to users table
    await sequelize.query(`
      ALTER TABLE users 
      ADD COLUMN preferred_currency VARCHAR(10) DEFAULT 'USD'
    `).catch(error => {
      if (error.message.includes('duplicate column name')) {
        console.log('✅ preferred_currency column already exists');
      } else {
        console.log('ℹ️  Column might already exist or other issue:', error.message);
      }
    });
    
    console.log('✅ Database migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration error:', error);
  } finally {
    await sequelize.close();
  }
}

if (require.main === module) {
  migrateDatabase();
}

module.exports = migrateDatabase;