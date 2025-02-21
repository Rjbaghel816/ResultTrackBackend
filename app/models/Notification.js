export default (sequelize, Sequelize) => {
  const Notification = sequelize.define('notifications', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { 
      type: Sequelize.INTEGER, 
      allowNull: false, 
      references: { model: 'users', key: 'id' } 
    },
    message: { type: Sequelize.STRING, allowNull: false },
    isRead: { type: Sequelize.BOOLEAN, defaultValue: false }
  });

  return Notification;
};
