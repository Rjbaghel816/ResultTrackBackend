import db from '../models/index.js';

export const createApplications = async (req, res) => {
  const { jobId, resumeUrl, status } = req.body;
  const jobSeekerId = req.user.id;
  try {
    // Check if the job exists
    const job = await db.job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ error: true, message: 'Job not found' });
    }

    // Check if the job seeker exists
    const jobSeeker = await db.jobSeeker.findByPk(jobSeekerId);
    if (!jobSeeker) {
      return res.status(404).json({ error: true, message: 'Job seeker not found' });
    }

    // Check if user has already applied for this job
    const existingApplication = await db.application.findOne({
      where: {
        jobId,
        jobSeekerId
      }
    });
    if (existingApplication) {
      return res.status(400).json({ 
        error: true, 
        message: 'You have already applied for this job' 
      });
    }

    // Create the application
    const application = await db.application.create({
      jobId,
      jobSeekerId,
      resumeUrl: resumeUrl || null, 
      status: status || 'pending' 
    });

    return res.status(201).json({ success: true, data: application });
  } catch (error) {
    console.error('Error creating application:', error);
    return res.status(500).json({ error: true, message: 'Internal server error' });
  }
};

export const getApplicationsDetails = async (req, res) => {
  const { jobId } = req.params;
  const limit = 10; // Default limit for number of jobs

  try {
    // Check if the job exists
    const job = await db.job.findByPk(jobId);
    
    if (!job) {
      // If job not found, retrieve all jobs with limit
      const allJobs = await db.job.findAll({
        limit,
        include: [{
          model: db.company,
          attributes: ['name', 'location', 'logoUrl','website','description']
        }],
        order: [['createdAt', 'DESC']]
      });

      return res.status(200).json({ 
        error: false,
        message: 'Showing all recent jobs',
        data: allJobs 
      });
    }

    // If job found, retrieve all applications for the job
    const applications = await db.application.findAll({
      where: { jobId },
      attributes: ['jobSeekerId',['status', 'applicationStatus']],
      include: [
        {
          model: db.jobSeeker,
          attributes: ['resumeUrl','skills','experience','education','work_experience'],
          include: [{
            model: db.user,
            attributes: ['fullName', 'email', 'phone', 'profilePicture']
          }]
        },
        {
          model: db.job,
          include: [{
            model: db.company,
            attributes: ['name', 'location', 'logoUrl','website','description']
          }]
        }
      ]
    });

    return res.status(200).json({ 
      error: false,
      data: applications 
    });
  } catch (error) {
    console.error('Error retrieving applications:', error);
    return res.status(500).json({ 
      error: true, 
      message: error.message || 'Internal server error' 
    });
  }
};

export const updateApplications = async (req, res) => {
  const { jobId } = req.params;
  const { status } = req.body;

  const jobSeekerId = req.user.id;
  try {
    // Check if the application exists
    const application = await db.application.findOne({
      where: { jobId, jobSeekerId }
    });

    if (!application) {
      return res.status(404).json({ error: true, message: 'Application not found' });
    }

    // Update the application status
    application.status = status;
    await application.save();

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    console.error('Error updating application:', error);
    return res.status(500).json({ error: true, message: 'Internal server error' });
  }
};