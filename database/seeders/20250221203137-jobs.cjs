module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('jobs', [
      {
        id: 1,
        title: 'Software Engineer',
        description: 'Looking for an experienced React developer.',
        companyId: 1,
        recruiterId: 2,
        location: 'Remote',
        salaryRange: '80,000 - 100,000 USD',
        status: 'open',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('jobs', null, {});
  }
};
