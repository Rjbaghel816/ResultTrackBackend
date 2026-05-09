import express from 'express';
import cors from 'cors';
import db from './models/index.js';
import courseRoutes from './routes/courseRoutes.js';
// import authenticate from './middleware/authJwt.js';
import omrSendingDetailsRoutes from './routes/omrSendingDetailsRoutes.js';
import omrReceivedRoutes from './routes/omrReceivedDetailsRoutes.js';
import CbcscourseRoutes from './routes/CbcscourseRoutes.js';
import CbcsomrSendingDetailsRoutes from './routes/CbcsomrSendingDetailsRoutes.js';
import CbcsomrReceivedRoutes from './routes/CbcsomrReceivedDetailsRoutes.js';
import resultRoutes from './routes/resultRoutes.js';
import authRoutes from './routes/authRoutes.js';
import issuesRoutes from './routes/issuesRoutes.js';
import userRoutes from './routes/user.routes.js';
import messageRoutes from './routes/messageRoutes.js';

const app = express();

app.use(express.json());
app.use(cors());

// Sync database and run seeders
async function initializeDatabase() {
  try {
    await db.sequelize.authenticate();
    console.log('Database connection has been established successfully.');
    await db.sequelize.sync();
    console.log('Database synced successfully');
    
    // Run seeders in development
    if (process.env.NODE_ENV === 'development') {
      const { exec } = await import('child_process');
      exec('npm run seed', (error, stdout, stderr) => {
        if (error) {
          console.log('Seeders already run or skipped');
        } else {
          console.log('Database seeded successfully');
        }
      });
    }
    
    // Auto-seed sample issues if table is empty
    await autoSeedIssues();
    await autoSeedResultIssues();
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

// Auto-seed sample issues when database is empty
async function autoSeedIssues() {
  try {
    const { Result } = db;
    
    // Check if there are any results with ISSUE_RAISED status
    const issueCount = await Result.count({
      where: {
        status: 'ISSUE_RAISED'
      }
    });
    
    if (issueCount === 0) {
      console.log('No issues found in database. Auto-seeding sample data...');
      
      // Insert sample issues data
      const sampleIssues = [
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
      ];
      
      await Result.bulkCreate(sampleIssues);
      console.log('Sample issues auto-seeded successfully');
    } else {
      console.log(`Found ${issueCount} existing issues in database`);
    }
  } catch (error) {
    console.error('Auto-seed issues error:', error.message);
  }
}

// Auto-seed result_issues table when empty
async function autoSeedResultIssues() {
  try {
    const { ResultIssue } = db;
    
    // Check if result_issues table is empty
    const count = await ResultIssue.count();
    
    if (count === 0) {
      console.log('result_issues table is empty. Auto-seeding sample data...');
      
      // Insert sample issues data
      const sampleIssues = [
        {
          courseId: 1,
          remark: 'OMR sheet not matched with student records',
          replyRemark: null,
          status: 'Pending',
          createdAt: new Date('2024-03-15'),
          updatedAt: new Date('2024-03-15')
        },
        {
          courseId: 2,
          remark: 'Marks mismatch between OMR and manual calculation',
          replyRemark: null,
          status: 'Pending',
          createdAt: new Date('2024-03-18'),
          updatedAt: new Date('2024-03-18')
        },
        {
          courseId: 3,
          remark: 'Student enrollment number not found in system',
          replyRemark: null,
          status: 'Pending',
          createdAt: new Date('2024-03-20'),
          updatedAt: new Date('2024-03-20')
        },
        {
          courseId: 1,
          remark: 'Duplicate entry for same student in different courses',
          replyRemark: null,
          status: 'Pending',
          createdAt: new Date('2024-03-22'),
          updatedAt: new Date('2024-03-22')
        },
        {
          courseId: 2,
          remark: 'Missing signature on OMR sheet',
          replyRemark: null,
          status: 'Pending',
          createdAt: new Date('2024-03-25'),
          updatedAt: new Date('2024-03-25')
        },
        {
          courseId: 3,
          remark: 'Incorrect roll number format',
          replyRemark: null,
          status: 'Pending',
          createdAt: new Date('2024-03-28'),
          updatedAt: new Date('2024-03-28')
        },
        {
          courseId: 1,
          remark: 'Subject code mismatch in result entry',
          replyRemark: null,
          status: 'Pending',
          createdAt: new Date('2024-04-01'),
          updatedAt: new Date('2024-04-01')
        },
        {
          courseId: 2,
          remark: 'Practical marks not uploaded',
          replyRemark: null,
          status: 'Pending',
          createdAt: new Date('2024-04-05'),
          updatedAt: new Date('2024-04-05')
        }
      ];
      
      await ResultIssue.bulkCreate(sampleIssues);
      console.log('result_issues table auto-seeded successfully');
    } else {
      console.log(`result_issues table has ${count} records`);
    }
  } catch (error) {
    console.error('Auto-seed result_issues error:', error.message);
  }
}

initializeDatabase();

// Routes
app.use('/api/results', resultRoutes);
app.use('/api/issues', issuesRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', omrReceivedRoutes);
app.use('/api', courseRoutes);
app.use('/api', omrSendingDetailsRoutes);
//-------------
app.use('/api', CbcsomrReceivedRoutes);
app.use('/api', CbcscourseRoutes);
app.use('/api', CbcsomrSendingDetailsRoutes);
app.use('/api/messages', messageRoutes);
userRoutes(app);

// Error handling middleware (MUST be after all routes)
import { errorHandler } from './middleware/errorMiddleware.js';
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});