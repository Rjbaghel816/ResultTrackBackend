module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('users', [
      {
        fullName: 'John Doe',
        email: 'john@example.com',
        password: '$2b$10$hashedpassword', // Hash your passwords before seeding
        phone: '1234567890',
        role: 'job_seeker',
        profilePicture: 'profile1.jpg',
        location: 'New York, USA',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        fullName: 'Jane Smith',
        email: 'jane@example.com',
        password: '$2b$10$hashedpassword',
        phone: '9876543210',
        role: 'recruiter',
        profilePicture: 'profile2.jpg',
        location: 'San Francisco, USA',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('users', null, {});
  }
};
