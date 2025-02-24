export default (sequelize, Sequelize) => {
  const JobSeeker = sequelize.define('job_seekers', {
    id: { 
      type: Sequelize.INTEGER, 
      primaryKey: true, 
      references: { model: 'users', key: 'id' } 
    },
    resumeUrl: { type: Sequelize.STRING, allowNull: true },
    skills: { type: Sequelize.JSON, allowNull: true }, // Example: ["JavaScript", "Python"]
    experience: { type: Sequelize.INTEGER, allowNull: true }, // Years of experience
    education: { type: Sequelize.JSON, allowNull: true }, // Example: [{"degree": "B.Tech", "year": 2022}]
    work_experience: { type: Sequelize.JSON, allowNull: true } // Example: [{"company": "Google", "title": "Software Engineer", "year": 2022}]
  });
  
  return JobSeeker;
};
  