/**
 * One-time migration: adds issueId column to the remarks table.
 * Run with: node --experimental-vm-modules scripts/add-issueId-migration.js
 *           OR:  node scripts/add-issueId-migration.js  (if using babel/esm)
 */

import db from '../app/models/index.js';

const runMigration = async () => {
  try {
    const queryInterface = db.sequelize.getQueryInterface();

    // Check if column already exists
    const tableDescription = await queryInterface.describeTable('remarks');
    
    if (tableDescription.issueId) {
      console.log('✅ issueId column already exists in remarks table. Nothing to do.');
      process.exit(0);
    }

    // Add the issueId column
    await queryInterface.addColumn('remarks', 'issueId', {
      type: db.Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'result_issues',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    console.log('✅ Successfully added issueId column to remarks table.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
};

runMigration();
