import express from 'express';
import cors from 'cors';
import db from './models/index.js';
import courseRoutes from './routes/courseRoutes.js';
// import authenticate from './middleware/authJwt.js';
import omrSendingDetailsRoutes from './routes/omrSendingDetailsRoutes.js';
import omrReceivedRoutes from './routes/omrReceivedDetailsRoutes.js';
import CbcscourseRoutes from './routes/CbcscourseRoutes.js';
import CbcsomrSendingDetailsRoutes from './routes/CbcsomrSendingDetailsRoutes.js';
import CbcsomrReceivedRoutes from './routes/CbcsomrReceivedDetailsRoutes.js';
import resultRoutes from './routes/resultRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(express.json());
app.use(cors());

// Sync database and run seeders
async function initializeDatabase() {
  try {
    await db.sequelize.authenticate();
    console.log('Database connection has been established successfully.');
    await db.sequelize.sync();
    console.log('Database synced successfully');
    
    // Run seeders in development
    if (process.env.NODE_ENV === 'development') {
      const { exec } = await import('child_process');
      exec('npm run seed', (error, stdout, stderr) => {
        if (error) {
          console.log('Seeders already run or skipped');
        } else {
          console.log('Database seeded successfully');
        }
      });
    }
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

initializeDatabase();

// Routes
app.use('/api', omrReceivedRoutes);
app.use('/api', courseRoutes);
app.use('/api', omrSendingDetailsRoutes);
//-------------
app.use('/api', CbcsomrReceivedRoutes);
app.use('/api', CbcscourseRoutes);
app.use('/api', CbcsomrSendingDetailsRoutes);
app.use('/api', resultRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});