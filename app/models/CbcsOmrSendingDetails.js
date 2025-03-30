export default (sequelize, Sequelize) => {   
  const CbcsOMRSendingDetails = sequelize.define('Cbcsomr_sending_details', {     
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
    omrSendingDate: {       
      type: Sequelize.DATE,       
      allowNull: false     
    },     
    status: {       
      type: Sequelize.ENUM('Pending', 'Sent', 'Not Sent'),       
      defaultValue: 'Pending'     
    }   
  }, {     
    tableName: 'Cbcsomr_sending_details',     
    timestamps: true   
  });    
  
  return CbcsOMRSendingDetails; 
};
  