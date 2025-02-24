export default (sequelize, Sequelize) => {
  const Recruiter = sequelize.define('recruiters', {
    id: { 
      type: Sequelize.INTEGER, 
      primaryKey: true, 
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE'
    },
    status: {
      type: Sequelize.ENUM('active', 'inactive'),
      defaultValue: 'active'
    },
    createdAt: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    },
    updatedAt: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    }
  });
  return Recruiter;
};
