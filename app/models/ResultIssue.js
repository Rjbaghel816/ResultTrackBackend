export default (sequelize, Sequelize) => {
  const ResultIssue = sequelize.define('result_issues', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    courseId: {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'courses',
        key: 'id'
      }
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
    remark: {
      type: Sequelize.TEXT,
      allowNull: false
    },
    replyRemark: {
      type: Sequelize.TEXT,
      allowNull: true
    },
    status: {
      type: Sequelize.STRING(50),
      defaultValue: 'Open'
    }
  }, {
    tableName: 'result_issues',
    timestamps: true,
    indexes: [
      { fields: ['resultId'] },
      { fields: ['omrReceivedId'] },
      { fields: ['cbcsOmrReceivedId'] },
      { fields: ['courseId'] }
    ]
  });

  return ResultIssue;
};
