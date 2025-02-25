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
    const { 
      page = 1, 
      limit = 50, 
      sort = 'createdAt', 
      order = 'DESC', 
      filter = '{}'
    } = req.query;

    const parsedPage = parseInt(page, 10);
    const parsedLimit = parseInt(limit, 10);
    const offset = (parsedPage - 1) * parsedLimit;

    // Parse the filter
    let parsedFilter = {};
    try {
      parsedFilter = JSON.parse(filter);
    } catch (err) {
      console.error('Error parsing filter:', err);
      return res.status(400).json({ 
        error: true, 
        message: 'Invalid filter format' 
      });
    }

    // Build where clause with filters
    const whereClause = {};
    
    // Title filter
    if (parsedFilter.title) {
      whereClause.title = { [Op.like]: `%${parsedFilter.title}%` };
    }

    // Salary range filter
    if (parsedFilter.salaryRange) {
      whereClause.salaryRange = parsedFilter.salaryRange;
    }

    // Job type filter
    if (parsedFilter.jobType) {
      whereClause.jobType = parsedFilter.jobType;
    }

    // Company filter
    if (parsedFilter.companyId) {
      whereClause.companyId = parsedFilter.companyId;
    }

    const { count, rows: jobs } = await db.job.findAndCountAll({
      where: whereClause,
      limit: parsedLimit,
      offset,
      order: [[sort, order]],
      include: [{
        model: db.company,
        attributes: ['name', 'location', 'logoUrl']
      }]
    });

    const totalPages = Math.ceil(count / parsedLimit);

    if (parsedPage > totalPages) {
      return res.status(404).json({ 
        error: true, 
        message: 'No data found' 
      });
    }

    return res.status(200).json({
      error: false,
      message: 'Request completed',
      data: {
        jobs,
        pagination: {
          currentPage: parsedPage,
          totalPages,
          totalJobs: count,
          limit: parsedLimit
        }
      }
    });

  } catch (error) {
    console.error('Error fetching jobs:', error);
    return res.status(500).json({ 
      error: true, 
      message: 'Error fetching jobs', 
      details: error.message 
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