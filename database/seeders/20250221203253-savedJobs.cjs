module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('saved_jobs', [
      {
        id: 1,
        jobId: 1,
        jobSeekerId: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('saved_jobs', null, {});
  }
};
