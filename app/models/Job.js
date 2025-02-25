export default (sequelize, Sequelize) => {
  const Job = sequelize.define('jobs', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
    recruiterId: { 
      type: Sequelize.INTEGER, 
      allowNull: false, 
      references: { model: 'recruiters', key: 'id' } 
    },
    companyId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: 'companies', key: 'id' }
    },
    title: { type: Sequelize.STRING, allowNull: false },
    description: { type: Sequelize.TEXT, allowNull: false },
    location: { type: Sequelize.STRING, allowNull: true },
    salaryRange: { type: Sequelize.STRING, allowNull: true }, // Example: "10LPA - 15LPA"
    jobType: { 
      type: Sequelize.ENUM('full-time', 'part-time', 'contract', 'internship'), 
      allowNull: false 
    },
    status: { type: Sequelize.ENUM('open', 'closed'), allowNull: false, defaultValue: 'open' },
    requiredSkills: { type: Sequelize.JSON, allowNull: true }, // Example: ["React", "Node.js"]
    experienceRequired: { type: Sequelize.INTEGER, allowNull: true } // Years
  });

  return Job;
};