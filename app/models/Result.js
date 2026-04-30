export default (sequelize, Sequelize) => {
  const Result = sequelize.define('results', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    className: {
      type: Sequelize.STRING,
      allowNull: false
    },
    session: {
      type: Sequelize.STRING,
      allowNull: false
    },
    rollNumber: {
      type: Sequelize.STRING,
      allowNull: true
    },
    enrollmentNumber: {
      type: Sequelize.STRING,
      allowNull: true
    },
    omrReceivedDate: {
      type: Sequelize.DATE,
      allowNull: true
    },
    type: {
      type: Sequelize.ENUM('CBCS', 'NON_CBCS'),
      allowNull: false,
      defaultValue: 'NON_CBCS'
    },
    status: {
      type: Sequelize.ENUM('OMR_NOT_RECEIVED', 'IN_PROCESS', 'DONE', 'ISSUE_RAISED', 'RESOLVED'),
      allowNull: false,
      defaultValue: 'OMR_NOT_RECEIVED'
    },
    theoryMarksGenerated: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    sessionalMarksConfirmed: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    isReturned: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    isCompleted: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    tableName: 'results',
    timestamps: true
  });

  return Result;
};
