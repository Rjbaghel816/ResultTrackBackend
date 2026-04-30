export default (sequelize, Sequelize) => {   
  const OMRReceivedDetails = sequelize.define('omr_received_details', {     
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
    omrReceivedDate: {       
      type: Sequelize.DATE,       
      allowNull: false     
    },
   
    status: {
      type: Sequelize.ENUM('Received', 'Processing', 'Completed', 'Issue Raised', 'Resolved', 'Result In Process', 'Done Result'),
      defaultValue: 'Received'
    }
  }, {     
    tableName: 'omr_received_details',     
    timestamps: true
    // , paranoid: true
  });    
  
  return OMRReceivedDetails; 
};