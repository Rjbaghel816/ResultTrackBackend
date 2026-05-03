/**
 * Migration: Convert existing remarks to history format
 * This migration migrates any existing single remark fields to the remark history system
 * 
 * The Remark model already exists to store remark history.
 * This migration ensures that:
 * 1. Any existing result.remark -> remarks history
 * 2. Any existing result_issues.remark -> remarks history
 * 3. Any existing result_issues.replyRemark -> remarks history
 */

'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Create remarks table if it doesn't exist
    await queryInterface.createTable('remarks', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      resultId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'results',
          key: 'id'
        }
      },
      issueId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'result_issues',
          key: 'id'
        }
      },
      text: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      role: {
        type: Sequelize.ENUM('COORDINATOR', 'RESULT_ADMIN', 'RESULT_CREATOR'),
        allowNull: false,
        defaultValue: 'COORDINATOR'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    }, {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci'
    });

    console.log('✅ Remarks table created');

    // Migrate existing results with remarks
    const results = await queryInterface.sequelize.query(
      'SELECT id, status FROM results WHERE remark IS NOT NULL AND remark != ""',
      { type: Sequelize.QueryTypes.SELECT }
    );

    for (const result of results) {
      const existingRemark = await queryInterface.sequelize.query(
        'SELECT remark FROM results WHERE id = ?',
        { replacements: [result.id], type: Sequelize.QueryTypes.SELECT }
      );

      if (existingRemark.length > 0 && existingRemark[0].remark) {
        await queryInterface.sequelize.query(
          'INSERT INTO remarks (resultId, text, role, createdAt) VALUES (?, ?, ?, NOW())',
          { replacements: [result.id, existingRemark[0].remark, 'COORDINATOR'] }
        );
      }
    }

    console.log(`✅ Migrated ${results.length} result remarks to history`);

    // Migrate existing result_issues with remarks
    const issues = await queryInterface.sequelize.query(
      'SELECT id, remark, replyRemark FROM result_issues WHERE remark IS NOT NULL AND remark != ""',
      { type: Sequelize.QueryTypes.SELECT }
    );

    for (const issue of issues) {
      // Migrate initial remark
      if (issue.remark) {
        await queryInterface.sequelize.query(
          'INSERT INTO remarks (issueId, text, role, createdAt) VALUES (?, ?, ?, NOW())',
          { replacements: [issue.id, issue.remark, 'COORDINATOR'] }
        );
      }

      // Migrate reply remark
      if (issue.replyRemark) {
        await queryInterface.sequelize.query(
          'INSERT INTO remarks (issueId, text, role, createdAt) VALUES (?, ?, ?, NOW())',
          { replacements: [issue.id, issue.replyRemark, 'RESULT_ADMIN'] }
        );
      }
    }

    console.log(`✅ Migrated ${issues.length} issue remarks to history`);
  },

  async down(queryInterface, Sequelize) {
    // This migration is not reversible as it migrates data
    console.log('❌ Migration cannot be reversed. Please restore from backup if needed.');
  }
};
