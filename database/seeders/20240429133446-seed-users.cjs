module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('users', [
      {
        fullName: 'Candidate User',
        email: 'candidate@user.com',
        password: '$2a$08$kO8SGO.nyNLC/Wg0ACkjw.wBrM963ns72mSljMCAtJLit/SmF.6Y.', // Hash your passwords before seeding
        phone: '1234567890',
        role: 'job_seeker',
        profilePicture: 'profile1.jpg',
        location: 'New York, USA',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        fullName: 'Recruiter user',
        email: 'recruiter@user.com',
        password: '$2a$08$kO8SGO.nyNLC/Wg0ACkjw.wBrM963ns72mSljMCAtJLit/SmF.6Y.',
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
