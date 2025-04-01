export default (sequelize, Sequelize) => {
  const User = sequelize.define('User', {
    id: { 
      type: Sequelize.INTEGER, 
      autoIncrement: true, 
      primaryKey: true 
    },
    email: { 
      type: Sequelize.STRING, 
      allowNull: false, 
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: { 
      type: Sequelize.STRING, 
      allowNull: false 
    },
    role: { 
      type: Sequelize.ENUM('job_seeker', 'recruiter', 'admin'), 
      allowNull: false,
      defaultValue: 'job_seeker'
    }
  }, {
    tableName: 'users',
    timestamps: true // Ensure createdAt and updatedAt are automatically managed
  });
    
  return User;
};