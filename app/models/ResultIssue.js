export default (sequelize, Sequelize) => {
  const ResultIssue = sequelize.define('result_issues', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    courseId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'courses',
        key: 'id'
      }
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
      type: Sequelize.ENUM('Pending', 'Resolved'),
      defaultValue: 'Pending'
    }
  }, {
    tableName: 'result_issues',
    timestamps: true
  });

  return ResultIssue;
};
