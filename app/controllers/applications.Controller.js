import db from '../models/index.js';

export const createApplications = async (req, res) => {
  const { jobId, jobSeekerId, resumeUrl, status } = req.body;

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

  try {
    // Check if the job exists
    const job = await db.job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ error: true, message: 'Job not found' });
    }

    // Retrieve all applications for the job
    const applications = await db.application.findAll({
      where: { jobId },
      include: [
        // { model: db.jobSeeker, include: [db.user] },
        // { model: db.job, include: [db.company] }
      ]
    });

    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    console.error('Error retrieving applications:', error);
    return res.status(500).json({ error: true, message: 'Internal server error' });
  }
};


export const updateApplications = async (req, res) => {
  const { jobId } = req.params;
  const { jobSeekerId, status } = req.body;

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