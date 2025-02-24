module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('notifications', [
      {
        id: 1,
        userId: 1,
        message: 'Your job application has been received.',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('notifications', null, {});
  }
};
