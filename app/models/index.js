import { Sequelize } from 'sequelize';
import DB_CONFIG from '../../config/db.config.js';
import Course from './course.js';
import OMRSendingDetails from './OmrSendingDetails.js'; // Ensure correct file name and path
import OMRReceivedDetails from './OMRReceivedDetails.js';

const sequelize = new Sequelize(DB_CONFIG.database, DB_CONFIG.username, DB_CONFIG.password, {
  host: DB_CONFIG.host,
  dialect: DB_CONFIG.dialect,
  pool: DB_CONFIG.pool,
  logging: DB_CONFIG.logging
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Define models
db.course = Course(sequelize, Sequelize);
db.omrSendingDetails = OMRSendingDetails(sequelize, Sequelize);
db.OMRReceivedDetails = OMRReceivedDetails(sequelize, Sequelize);

// Define associations
db.course.hasMany(db.omrSendingDetails, { foreignKey: 'courseId' });
db.omrSendingDetails.belongsTo(db.course, { foreignKey: 'courseId' });

// OMRReceivedDetails belongs to OMRSendingDetails
// db.OMRReceivedDetails.belongsTo(db.omrSendingDetails, { foreignKey: 'courseId' });

// // OMRSendingDetails has many OMRReceivedDetails
// db.omrSendingDetails.hasMany(db.OMRReceivedDetails, { foreignKey: 'courseId' });



export default db;