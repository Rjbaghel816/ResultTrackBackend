const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface) => {
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync('password123', salt);
    
    await queryInterface.bulkInsert('users', [
      {
        email: 'candidate@user.com',
        password: hashedPassword,
        role: 'job_seeker',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        email: 'recruiter@user.com',
        password: hashedPassword,
        role: 'recruiter',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        email: 'admin@user.com',
        password: hashedPassword,
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('users', null, {});
  }
};