import Sequelize from 'sequelize';
import DB_CONFIG from '../../config/db.config.js';

import createUserModel from './User.js';
import createJobSeekerModel from './JobSeeker.js';
import createRecruiterModel from './Recruiter.js';
import createCompanyModel from './Company.js';
import createJobModel from './Job.js';
import createApplicationModel from './Application.js';
import createSavedJobModel from './SavedJob.js';
import createSubscriptionModel from './Subscription.js';
import createPaymentModel from './Payment.js';
import createNotificationModel from './Notification.js';

const sequelize = new Sequelize({ ...DB_CONFIG });

const db = {
  Sequelize,
  sequelize,
  user: createUserModel(sequelize, Sequelize),
  jobSeeker: createJobSeekerModel(sequelize, Sequelize),
  recruiter: createRecruiterModel(sequelize, Sequelize),
  company: createCompanyModel(sequelize, Sequelize),
  job: createJobModel(sequelize, Sequelize),
  application: createApplicationModel(sequelize, Sequelize),
  savedJob: createSavedJobModel(sequelize, Sequelize),
  subscription: createSubscriptionModel(sequelize, Sequelize),
  payment: createPaymentModel(sequelize, Sequelize),
  notification: createNotificationModel(sequelize, Sequelize),
  ROLES: ['job_seeker', 'recruiter', 'admin']
};

// Define Associations

// Users (Common Table) -> JobSeekers & Recruiters (Role-Based)
db.user.hasOne(db.jobSeeker, { foreignKey: 'id', onDelete: 'CASCADE' });
db.jobSeeker.belongsTo(db.user, { foreignKey: 'id' });

db.user.hasOne(db.recruiter, { foreignKey: 'id', onDelete: 'CASCADE' });
db.recruiter.belongsTo(db.user, { foreignKey: 'id' });

// Recruiters & Companies (A recruiter belongs to a company)
db.recruiter.hasOne(db.company, { foreignKey: 'recruiterId', onDelete: 'CASCADE' });
db.company.belongsTo(db.recruiter, { foreignKey: 'recruiterId' });

// Jobs & Companies (A company has multiple jobs)
db.company.hasMany(db.job, { foreignKey: 'companyId', onDelete: 'CASCADE' });
db.job.belongsTo(db.company, { foreignKey: 'companyId' });

// Recruiters & Jobs (A recruiter posts jobs)
db.recruiter.hasMany(db.job, { foreignKey: 'recruiterId', onDelete: 'CASCADE' });
db.job.belongsTo(db.recruiter, { foreignKey: 'recruiterId' });

// JobSeekers & Applications (Job seekers apply for jobs)
db.jobSeeker.hasMany(db.application, { foreignKey: 'jobSeekerId', onDelete: 'CASCADE' });
db.application.belongsTo(db.jobSeeker, { foreignKey: 'jobSeekerId' });

db.job.hasMany(db.application, { foreignKey: 'jobId', onDelete: 'CASCADE' });
db.application.belongsTo(db.job, { foreignKey: 'jobId' });

// JobSeekers & Saved Jobs (Job seekers save jobs)
db.jobSeeker.hasMany(db.savedJob, { foreignKey: 'jobSeekerId', onDelete: 'CASCADE' });
db.savedJob.belongsTo(db.jobSeeker, { foreignKey: 'jobSeekerId' });

db.job.hasMany(db.savedJob, { foreignKey: 'jobId', onDelete: 'CASCADE' });
db.savedJob.belongsTo(db.job, { foreignKey: 'jobId' });

// Recruiters & Subscriptions (Recruiters subscribe to premium plans)
db.recruiter.hasOne(db.subscription, { foreignKey: 'recruiterId', onDelete: 'CASCADE' });
db.subscription.belongsTo(db.recruiter, { foreignKey: 'recruiterId' });

// JobSeekers & Payments (Payments for premium access)
db.jobSeeker.hasMany(db.payment, { foreignKey: 'jobSeekerId', onDelete: 'CASCADE' });
db.payment.belongsTo(db.jobSeeker, { foreignKey: 'jobSeekerId' });

// Users & Notifications
db.user.hasMany(db.notification, { foreignKey: 'userId', onDelete: 'CASCADE' });
db.notification.belongsTo(db.user, { foreignKey: 'userId' });


// Define Associations
// Users -> JobSeekers & Recruiters
db.user.hasOne(db.jobSeeker, { foreignKey: 'id', onDelete: 'CASCADE' });
db.jobSeeker.belongsTo(db.user, { foreignKey: 'id' });

db.user.hasOne(db.recruiter, { foreignKey: 'id', onDelete: 'CASCADE' });
db.recruiter.belongsTo(db.user, { foreignKey: 'id' });

// User -> Company (through recruiter)
db.user.hasOne(db.company, { 
  foreignKey: 'recruiterId',
  through: db.recruiter 
});
db.company.belongsTo(db.user, { 
  foreignKey: 'recruiterId',
  through: db.recruiter 
});
export default db;