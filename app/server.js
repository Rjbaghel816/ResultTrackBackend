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
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(express.json());
app.use(cors());
// Sync database
db.sequelize.sync();

// Routes
app.use('/api', omrReceivedRoutes);
app.use('/api', courseRoutes);
app.use('/api', omrSendingDetailsRoutes);
//-------------
app.use('/api', CbcsomrReceivedRoutes);
app.use('/api', CbcscourseRoutes);
app.use('/api', CbcsomrSendingDetailsRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});