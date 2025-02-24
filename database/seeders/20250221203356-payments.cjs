module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('payments', [
      {
        id: 1,
        jobSeekerId: 1,
        amount: 199.99,
        paymentStatus: 'completed',
        transactionId: '1234567890',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('payments', null, {});
  }
};
