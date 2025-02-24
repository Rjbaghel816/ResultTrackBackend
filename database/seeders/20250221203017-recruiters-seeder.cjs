module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('recruiters', [
      {
        id: 2, // Same as user's ID
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('recruiters', null, {});
  }
};
