module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('subscriptions', [
      {
        id: 1,
        recruiterId: 2,
        planName: 'Premium',
        validTill: new Date(new Date().setMonth(new Date().getMonth() + 6)),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('subscriptions', null, {});
  }
};
