export default (sequelize, Sequelize) => {
  const CbcsCourse = sequelize.define('Cbcscourses', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    courseName: {
      type: Sequelize.STRING,
      allowNull: false
    },
    session: {
      type: Sequelize.STRING,
      allowNull: false
    },
    date: {
      type: Sequelize.DATE,
      allowNull: false
    },
    status: {
      type: Sequelize.ENUM('Pending', 'Received', 'Not Received'),
      defaultValue: 'Pending'
    }
  }, 
  {
    timestamps: true // yahan add kar do
  });
  
  return CbcsCourse;
};
  