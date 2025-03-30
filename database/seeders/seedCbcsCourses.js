// database/seeders/seedCourses.js (ya jo bhi tumhara seed file ka naam hai)
export const up = async (queryInterface) => {
  await queryInterface.bulkInsert('Cbcscourses', [
    {
      courseName: 'Mathematics',
      session: '2023-2024',
      date: new Date('2023-10-01'),
      status: 'Pending',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      courseName: 'Physics',
      session: '2023-2024',
      date: new Date('2023-10-02'),
      status: 'Received',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      courseName: 'Chemistry',
      session: '2023-2024',
      date: new Date('2023-10-03'),
      status: 'Not Received',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);
};

export const down = async (queryInterface) => {
  await queryInterface.bulkDelete('Cbcscourses', null, {});
};