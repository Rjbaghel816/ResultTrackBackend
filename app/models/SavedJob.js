export default (sequelize, Sequelize) => {
  const SavedJob = sequelize.define('saved_jobs', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
    jobSeekerId: { 
      type: Sequelize.INTEGER, 
      allowNull: false, 
      references: { model: 'job_seekers', key: 'id' } 
    },
    jobId: { 
      type: Sequelize.INTEGER, 
      allowNull: false, 
      references: { model: 'jobs', key: 'id' } 
    }
  });

  return SavedJob;
};
