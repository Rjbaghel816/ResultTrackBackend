export const up = async (queryInterface) => {
  await queryInterface.bulkInsert('Cbcsomr_received_details', [
    {
      courseName: 'Course 1',
      session: '2023-2024',
      omrReceivedDate: new Date('2023-11-01'),
      status: 'Received',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      courseName: 'Course 2',
      session: '2023-2024',
      omrReceivedDate: new Date('2023-11-02'),
      status: 'Processing',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      courseName: 'Course 3',
      session: '2023-2024',
      omrReceivedDate: new Date('2023-11-03'),
      status: 'Completed',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);
};

export const down = async (queryInterface) => {
  await queryInterface.bulkDelete('Cbcsomr_received_details', null, {});
};