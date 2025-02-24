export default (sequelize, Sequelize) => {
  const User = sequelize.define('users', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
    fullName: { type: Sequelize.STRING, allowNull: false },
    email: { type: Sequelize.STRING, allowNull: false, unique: true },
    password: { type: Sequelize.STRING, allowNull: false },
    phone: { type: Sequelize.STRING, allowNull: true },
    role: { 
      type: Sequelize.ENUM('job_seeker', 'recruiter', 'admin'), 
      allowNull: false 
    },
    profilePicture: { type: Sequelize.STRING, allowNull: true },
    location: { type: Sequelize.STRING, allowNull: true },
    otp: { type: Sequelize.STRING, allowNull: true },
    otpExpires: { type: Sequelize.DATE, allowNull: true }
  });

  return User;
};
