module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('companies', [
      {
        id: 1,
        name: 'Tech Solutions Inc.',
        recruiterId: 2,
        website: 'https://vitabletech.in',
        location: 'San Francisco, USA',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('companies', null, {});
  }
};
