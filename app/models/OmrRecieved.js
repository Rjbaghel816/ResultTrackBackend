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
      type: Sequelize.ENUM('Received', 'Processing', 'Completed'),
      defaultValue: 'Received'
    }
  }, {     
    tableName: 'omr_received_details',     
    timestamps: true,
    paranoid: true // Optional: for soft deletion
  });    
  
  return OMRReceivedDetails; 
};