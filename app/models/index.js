import { Sequelize } from 'sequelize';
import DB_CONFIG from '../../config/db.config.js';
import Course from './course.js';
import OMRSendingDetails from './OmrSendingDetails.js'; // Ensure correct file name and path
import OMRReceivedDetails from './OMRReceivedDetails.js';
import CbcsCourse from './CbcsCourse.js';
import CbcsOMRReceivedDetails from './CbcsOMRReceivedDetails.js';
import CbcsOMRSendingDetails from './CbcsOmrSendingDetails.js';
import UserModel from './User.js';
import ResultModel from './Result.js';
import RemarkModel from './Remark.js';
import ResultIssueModel from './ResultIssue.js';
import ResultRemarkModel from './ResultRemark.js';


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
db.Cbcscourse = CbcsCourse(sequelize, Sequelize);
db.CbcsomrSendingDetails = CbcsOMRSendingDetails(sequelize, Sequelize);
db.CbcsOMRReceivedDetails = CbcsOMRReceivedDetails(sequelize, Sequelize);
db.User = UserModel(sequelize, Sequelize);
db.Result = ResultModel(sequelize, Sequelize);
db.Remark = RemarkModel(sequelize, Sequelize);
db.ResultIssue = ResultIssueModel(sequelize, Sequelize);
db.ResultRemark = ResultRemarkModel(sequelize, Sequelize);


// Define associations
db.course.hasMany(db.omrSendingDetails, { foreignKey: 'courseId' });
db.omrSendingDetails.belongsTo(db.course, { foreignKey: 'courseId' });

db.Cbcscourse.hasMany(db.CbcsomrSendingDetails, { foreignKey: 'courseId' });
db.CbcsomrSendingDetails.belongsTo(db.Cbcscourse, { foreignKey: 'courseId' });

// Result & Remark associations
db.Result.hasMany(db.Remark, { as: 'remarks', foreignKey: 'resultId' });
db.Remark.belongsTo(db.Result, { as: 'result', foreignKey: 'resultId' });

// ResultIssue associations
db.course.hasMany(db.ResultIssue, { as: 'issues', foreignKey: 'courseId' });
db.ResultIssue.belongsTo(db.course, { as: 'course', foreignKey: 'courseId' });

// ResultIssue & Result/OMR associations
db.Result.hasMany(db.ResultIssue, { as: 'issues', foreignKey: 'resultId' });
db.ResultIssue.belongsTo(db.Result, { as: 'result', foreignKey: 'resultId' });

db.OMRReceivedDetails.hasMany(db.ResultIssue, { as: 'issues', foreignKey: 'omrReceivedId' });
db.ResultIssue.belongsTo(db.OMRReceivedDetails, { as: 'omrDetail', foreignKey: 'omrReceivedId' });

db.CbcsOMRReceivedDetails.hasMany(db.ResultIssue, { as: 'issues', foreignKey: 'cbcsOmrReceivedId' });
db.ResultIssue.belongsTo(db.CbcsOMRReceivedDetails, { as: 'cbcsOmrDetail', foreignKey: 'cbcsOmrReceivedId' });


// ResultIssue & Remark associations (remark history)
db.ResultIssue.hasMany(db.Remark, { as: 'remarks', foreignKey: 'issueId' });
db.Remark.belongsTo(db.ResultIssue, { as: 'issue', foreignKey: 'issueId' });

import MessageFactory from './Message.js';
db.Message = MessageFactory(sequelize, Sequelize);

db.User.hasMany(db.Message, { foreignKey: 'userId' });
db.Message.belongsTo(db.User, { foreignKey: 'userId' });


export default db;
