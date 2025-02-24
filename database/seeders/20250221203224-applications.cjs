module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('applications', [
      {
        id: 1,
        jobId: 1,
        jobSeekerId: 1,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('applications', null, {});
  }
};
