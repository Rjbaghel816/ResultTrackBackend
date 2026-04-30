// database/seeders/seedIssues.js
// Seeder for sample issues data - follows existing seeder pattern
export const up = async (queryInterface) => {
  await queryInterface.bulkInsert('results', [
    {
      className: 'BSc',
      session: '2023-2024',
      rollNumber: 'RS001',
      enrollmentNumber: 'EN2023001',
      type: 'NON_CBCS',
      status: 'ISSUE_RAISED',
      theoryMarksGenerated: true,
      sessionalMarksConfirmed: true,
      isReturned: false,
      isCompleted: false,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-20')
    },
    {
      className: 'BCom',
      session: '2023-2024',
      rollNumber: 'CM001',
      enrollmentNumber: 'EN2023002',
      type: 'NON_CBCS',
      status: 'ISSUE_RAISED',
      theoryMarksGenerated: true,
      sessionalMarksConfirmed: true,
      isReturned: false,
      isCompleted: false,
      createdAt: new Date('2024-02-10'),
      updatedAt: new Date('2024-02-15')
    },
    {
      className: 'BA',
      session: '2023-2024',
      rollNumber: 'AR001',
      enrollmentNumber: 'EN2023003',
      type: 'NON_CBCS',
      status: 'ISSUE_RAISED',
      theoryMarksGenerated: true,
      sessionalMarksConfirmed: true,
      isReturned: false,
      isCompleted: false,
      createdAt: new Date('2024-02-20'),
      updatedAt: new Date('2024-02-25')
    },
    {
      className: 'BSc',
      session: '2022-2023',
      rollNumber: 'RS002',
      enrollmentNumber: 'EN2022001',
      type: 'NON_CBCS',
      status: 'ISSUE_RAISED',
      theoryMarksGenerated: true,
      sessionalMarksConfirmed: true,
      isReturned: false,
      isCompleted: false,
      createdAt: new Date('2023-11-05'),
      updatedAt: new Date('2023-11-10')
    },
    {
      className: 'BCom',
      session: '2022-2023',
      rollNumber: 'CM002',
      enrollmentNumber: 'EN2022002',
      type: 'NON_CBCS',
      status: 'ISSUE_RAISED',
      theoryMarksGenerated: true,
      sessionalMarksConfirmed: true,
      isReturned: false,
      isCompleted: false,
      createdAt: new Date('2023-12-01'),
      updatedAt: new Date('2023-12-05')
    },
    {
      className: 'MA',
      session: '2023-2024',
      rollNumber: 'MA001',
      enrollmentNumber: 'EN2023004',
      type: 'NON_CBCS',
      status: 'ISSUE_RAISED',
      theoryMarksGenerated: true,
      sessionalMarksConfirmed: true,
      isReturned: false,
      isCompleted: false,
      createdAt: new Date('2024-03-05'),
      updatedAt: new Date('2024-03-10')
    },
    {
      className: 'MCom',
      session: '2023-2024',
      rollNumber: 'MC001',
      enrollmentNumber: 'EN2023005',
      type: 'NON_CBCS',
      status: 'ISSUE_RAISED',
      theoryMarksGenerated: true,
      sessionalMarksConfirmed: true,
      isReturned: false,
      isCompleted: false,
      createdAt: new Date('2024-03-15'),
      updatedAt: new Date('2024-03-20')
    }
  ]);
};

export const down = async (queryInterface) => {
  await queryInterface.bulkDelete('results', {
    status: 'ISSUE_RAISED'
  }, {});
};