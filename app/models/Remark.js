export default (sequelize, Sequelize) => {
  const Remark = sequelize.define('remarks', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    resultId: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    omrReceivedId: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    cbcsOmrReceivedId: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    issueId: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    text: {
      type: Sequelize.TEXT,
      allowNull: false
    },
    role: {
      type: Sequelize.ENUM('COORDINATOR', 'RESULT_ADMIN', 'RESULT_CREATOR'),
      allowNull: false
    }
  }, {
    tableName: 'remarks',
    timestamps: true,
    updatedAt: false
  });

  return Remark;
};
