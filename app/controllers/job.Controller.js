import { Op } from 'sequelize';
import db from '../models/index.js';

export const createJobs = async (req, res) => {
  const recruiterId = req.user.id;
  const {role} = req.user;
  if (role !== 'recruiter') {
    return res.status(403).json({ message: 'Only recruiters can create jobs' });
  }

  try {
    const job = await db.job.create({...req.body, recruiterId});

    return res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    console.error('Error creating job:', error);
    return res.status(500).json({ message: 'An error occurred while creating the job', error: error.message });
  }
};

export const getJobDetails = async (req, res) => {
  try {
    const { title, page = 1, limit = 50 } = req.query; // Default page = 1, limit = 10

    const whereClause = {};
    if (title) {
      whereClause.title = { [Op.like]: `%${title}%` };
    }

    const offset = (page - 1) * limit;

    const jobs = await db.job.findAll({
      where: whereClause,
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10)
    });

    return res.status(200).json({ jobs });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return res.status(500).json({ message: 'Error fetching jobs', error: error.message });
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
  const recruiterId = req.user.id;
  const { role } = req.user;

  // Check if user is a recruiter
  if (role !== 'recruiter') {
    return res.status(403).json({ message: 'Only recruiters can update jobs' });
  }

  try {
    // Find the job and check if it belongs to the recruiter
    const job = await db.job.findOne({ 
      where: { 
        id: jobId,
        recruiterId // Add this condition to check job ownership
      } 
    });

    if (!job) {
      return res.status(404).json({ 
        message: 'Job not found or you do not have permission to update this job' 
      });
    }

    // Update all fields from req.body
    await job.update(req.body);

    return res.status(200).json({ 
      message: 'Job updated successfully', 
      job 
    });
  } catch (error) {
    console.error('Error updating job:', error);
    return res.status(500).json({ 
      message: 'An error occurred while updating the job', 
      error: error.message 
    });
  }
};

export const deleteJobs = async (req, res) => {
  const { jobId } = req.params;
  const recruiterId = req.user.id;
  const { role } = req.user;

  // Check if user is a recruiter
  if (role !== 'recruiter') {
    return res.status(403).json({ message: 'Only recruiters can delete jobs' });
  }

  try {
    // Find the job and check if it belongs to the recruiter
    const job = await db.job.findOne({ 
      where: { 
        id: jobId,
        recruiterId // Add this condition to check job ownership
      } 
    });

    if (!job) {
      return res.status(404).json({ 
        message: 'Job not found or you do not have permission to delete this job' 
      });
    }

    await job.destroy();

    return res.status(200).json({ 
      message: 'Job deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting job:', error);
    return res.status(500).json({ 
      message: 'An error occurred while deleting the job', 
      error: error.message 
    });
  }
};