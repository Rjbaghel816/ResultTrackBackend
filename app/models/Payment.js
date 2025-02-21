export default (sequelize, Sequelize) => {
  const Payment = sequelize.define('payments', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
    jobSeekerId: { 
      type: Sequelize.INTEGER, 
      allowNull: false, 
      references: { model: 'job_seekers', key: 'id' } 
    },
    amount: { type: Sequelize.FLOAT, allowNull: false },
    paymentStatus: { 
      type: Sequelize.ENUM('pending', 'completed', 'failed'), 
      allowNull: false 
    },
    transactionId: { type: Sequelize.STRING, allowNull: false }
  });

  return Payment;
};
