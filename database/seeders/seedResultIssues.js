// database/seeders/seedResultIssues.js
// Seeder for result_issues table - follows existing seeder pattern
export const up = async (queryInterface) => {
  await queryInterface.bulkInsert('result_issues', [
    {
      courseId: 4,
      remark: 'OMR sheet not matched with student records',
      replyRemark: null,
      status: 'Pending',
      createdAt: new Date('2024-03-15'),
      updatedAt: new Date('2024-03-15')
    },
    {
      courseId: 5,
      remark: 'Marks mismatch between OMR and manual calculation',
      replyRemark: null,
      status: 'Pending',
      createdAt: new Date('2024-03-18'),
      updatedAt: new Date('2024-03-18')
    },
    {
      courseId: 6,
      remark: 'Student enrollment number not found in system',
      replyRemark: null,
      status: 'Pending',
      createdAt: new Date('2024-03-20'),
      updatedAt: new Date('2024-03-20')
    },
    {
      courseId: 4,
      remark: 'Duplicate entry for same student in different courses',
      replyRemark: null,
      status: 'Pending',
      createdAt: new Date('2024-03-22'),
      updatedAt: new Date('2024-03-22')
    },
    {
      courseId: 5,
      remark: 'Missing signature on OMR sheet',
      replyRemark: null,
      status: 'Pending',
      createdAt: new Date('2024-03-25'),
      updatedAt: new Date('2024-03-25')
    },
    {
      courseId: 6,
      remark: 'Incorrect roll number format',
      replyRemark: null,
      status: 'Pending',
      createdAt: new Date('2024-03-28'),
      updatedAt: new Date('2024-03-28')
    },
    {
      courseId: 4,
      remark: 'Subject code mismatch in result entry',
      replyRemark: null,
      status: 'Pending',
      createdAt: new Date('2024-04-01'),
      updatedAt: new Date('2024-04-01')
    },
    {
      courseId: 5,
      remark: 'Practical marks not uploaded',
      replyRemark: null,
      status: 'Pending',
      createdAt: new Date('2024-04-05'),
      updatedAt: new Date('2024-04-05')
    }
  ]);
};

export const down = async (queryInterface) => {
  await queryInterface.bulkDelete('result_issues', null, {});
};