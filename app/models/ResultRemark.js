export default (sequelize, Sequelize) => {
  const ResultRemark = sequelize.define(
    'result_remarks',
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      resultId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        field: 'result_id'
      },
      remark: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      section: {
        type: Sequelize.STRING(30),
        allowNull: true
      },
      sourceType: {
        type: Sequelize.ENUM('RESULT', 'OMR', 'CBCS_OMR'),
        allowNull: false,
        defaultValue: 'RESULT',
        field: 'source_type'
      }
    },
    {
      tableName: 'result_remarks',
      timestamps: true,
      updatedAt: false,
      underscored: true,
      indexes: [
        { fields: ['result_id'] }
      ]
    }
  );

  return ResultRemark;
};
