export default (sequelize, Sequelize) => {
  const Remark = sequelize.define('remarks', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    resultId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    text: {
      type: Sequelize.TEXT,
      allowNull: false
    },
    role: {
      type: Sequelize.ENUM('COORDINATOR', 'RESULT_ADMIN'),
      allowNull: false
    }
  }, {
    tableName: 'remarks',
    timestamps: true,
    updatedAt: false
  });

  return Remark;
};
