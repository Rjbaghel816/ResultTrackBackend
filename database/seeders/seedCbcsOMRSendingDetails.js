export const up = async (queryInterface, Sequelize) => {
  await queryInterface.bulkInsert('Cbcsomr_sending_details', [
    {
      courseName: 'Course 1', // Changed from courseId to courseName
      session: '2023-2024',
      omrSendingDate: new Date('2023-10-15'),
      status: 'Pending',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      courseName: 'Course 2', // Changed from courseId to courseName
      session: '2023-2024',
      omrSendingDate: new Date('2023-10-16'),
      status: 'Sent',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      courseName: 'Course 3', // Changed from courseId to courseName
      session: '2023-2024',
      omrSendingDate: new Date('2023-10-17'),
      status: 'Not Sent',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);
};

export const down = async (queryInterface, Sequelize) => {
  await queryInterface.bulkDelete('Cbcsomr_sending_details', null, {});
};