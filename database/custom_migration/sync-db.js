import db from '../../app/models/index.js';

const syncDatabase = async () => {
  try {
    // This will create tables based on your models
    await db.sequelize.sync({ force: true }); // force:true will drop existing tables
    console.log('✅ Database synchronized successfully');
  } catch (error) {
    console.error('❌ Error synchronizing database:', error);
  }
};

syncDatabase();