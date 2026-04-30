'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDescription = await queryInterface.describeTable('remarks');
    if (!tableDescription.issueId) {
      await queryInterface.addColumn('remarks', 'issueId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'result_issues',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('remarks', 'issueId');
  }
};
