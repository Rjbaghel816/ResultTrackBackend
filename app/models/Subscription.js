export default (sequelize, Sequelize) => {
  const Subscription = sequelize.define('subscriptions', {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    recruiterId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    planName: {
      type: Sequelize.STRING,
      allowNull: false
    },
    validTill: {
      type: Sequelize.DATE,
      allowNull: false
    }
  });
  
  return Subscription;
};
  