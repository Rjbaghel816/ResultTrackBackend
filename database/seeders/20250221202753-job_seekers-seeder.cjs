module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('job_seekers', [
      {
        id: 1, // Same as user's ID
        resumeUrl: 'resume1.pdf',
        skills: JSON.stringify(['JavaScript', 'React', 'Node.js']),
        education: JSON.stringify([{'degree': 'B.Tech', 'year': 2022}]),
        work_experience: JSON.stringify([{'company': 'Google', 'title': 'Software Engineer', 'year': 2022}]),
        experience: 3,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('job_seekers', null, {});
  }
};
