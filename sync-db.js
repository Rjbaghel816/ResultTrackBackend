import db from './app/models/index.js';

async function syncDatabase() {
  try {
    console.log('🔄 Starting database sync (alter: true)...');
    await db.sequelize.authenticate();
    console.log('✅ Connected to database.');
    
    // Using alter: true will add missing columns and update ENUMs without deleting data
    await db.sequelize.sync({ alter: true });
    
    console.log('✅ Database schema updated successfully.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database sync failed:', error);
    process.exit(1);
  }
}

syncDatabase();
