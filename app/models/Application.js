export default (sequelize, Sequelize) => {
  const Application = sequelize.define('applications', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
    jobId: { 
      type: Sequelize.INTEGER, 
      allowNull: false, 
      references: { model: 'jobs', key: 'id' } 
    },
    jobSeekerId: { 
      type: Sequelize.INTEGER, 
      allowNull: false, 
      references: { model: 'job_seekers', key: 'id' } 
    },
    status: { 
      type: Sequelize.ENUM('pending', 'shortlisted', 'rejected', 'hired'), 
      defaultValue: 'pending' 
    }
  });

  return Application;
};
