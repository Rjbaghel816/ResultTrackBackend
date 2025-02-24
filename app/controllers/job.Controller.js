import db from '../models/index.js';

export const createJobs = async (req, res) => {
  const { title, description, salaryRange, jobType, companyId, recruiterId, status } = req.body;

  try {
    const job = await db.job.create({
      title,
      description,
      salaryRange, 
      jobType,
      companyId,
      recruiterId,
      status 
    });

    return res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    console.error('Error creating job:', error);
    return res.status(500).json({ message: 'An error occurred while creating the job', error: error.message });
  }
};
export const getJobDetails = async (req, res) => {
  try {
    // const page = 1; 
    // const limit = 50; 
    // const order = "ASC"; 
    // const offset = (page - 1) * limit; 

    // Jobs fetch karna
    const jobs = await db.job.findAll({
      include: [
        // { model: db.company, attributes: ['name', 'location'] }
      ]
      // limit: limit,
      // offset: offset,
      // order: [["createdAt", order]], // Sorting applied
    });
    // return res.status(200).json({ jobs, page, limit, order });
    return res.status(200).json({ jobs });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return res.status(500).json({
      message: 'An error occurred while fetching jobs',
      error: error.message
    });
  }
};


export const getJobDetailsById = async (req, res) => {
  const { jobId } = req.params;

  try {
    const job = await db.job.findOne({
      
      where: { id: jobId },
      include: [
        // { model: db.company, attributes: ['name', 'location'] }
      ]
    });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    return res.status(200).json({ job });
  } catch (error) {
    console.error('Error fetching job:', error);
    return res.status(500).json({ message: 'An error occurred while fetching the job', error: error.message });
  }
};
export const updateJobs = async (req, res) => {
  const { jobId } = req.params;
  const { title, description, salaryRange, jobType, companyId } = req.body;

  try {
    const job = await db.job.findOne({ where: { id: jobId } });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    
    job.title = title || job.title;
    job.description = description || job.description;
    job.salaryRange = salaryRange || job.salaryRange; 
    job.jobType = jobType || job.jobType;
    job.companyId = companyId || job.companyId;

    await job.save();

    return res.status(200).json({ message: 'Job updated successfully', job });
  } catch (error) {
    console.error('Error updating job:', error);
    return res.status(500).json({ message: 'An error occurred while updating the job', error: error.message });
  }
};
export const deleteJobs = async (req, res) => {
  const { jobId } = req.params;

  try {
    const job = await db.job.findOne({ where: { id: jobId } });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await job.destroy();

    return res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    return res.status(500).json({ message: 'An error occurred while deleting the job', error: error.message });
  }
};