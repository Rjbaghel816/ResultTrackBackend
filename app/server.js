import express from 'express';
import cors from 'cors';
import db from './models/index.js';
import courseRoutes from './routes/courseRoutes.js';
import authenticate from './middleware/auth.js';
import omrSendingDetailsRoutes from './routes/omrSendingDetailsRoutes.js';
import omrReceivedRoutes from './routes/omrReceivedDetailsRoutes.js';
import CbcscourseRoutes from './routes/CbcscourseRoutes.js';
import CbcsomrSendingDetailsRoutes from './routes/CbcsomrSendingDetailsRoutes.js';
import CbcsomrReceivedRoutes from './routes/CbcsomrReceivedDetailsRoutes.js';

const app = express();

app.use(express.json());
app.use(cors());
// Sync database
db.sequelize.sync();

// Routes
app.use('/api', omrReceivedRoutes);
app.use('/api', authenticate, courseRoutes);
app.use('/api', omrSendingDetailsRoutes);
//-------------
app.use('/api', CbcsomrReceivedRoutes);
app.use('/api', authenticate, CbcscourseRoutes);
app.use('/api', CbcsomrSendingDetailsRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});