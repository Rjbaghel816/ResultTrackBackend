import authJwt from '../middleware/authJwt.js';
import { createJobs, getJobDetails, getJobDetailsById, updateJobs, deleteJobs } from '../controllers/job.Controller.js';
import {JobCreateValidation,JobUpdateValidation } from '../Validations/jobValidation.js';

const jobRoutes = (app) => {
  app.get('/api/jobs', [authJwt.verifyToken], getJobDetails);
  app.get('/api/jobs/:jobId',[authJwt.verifyToken],getJobDetailsById);

  app.post('/api/jobs', [authJwt.verifyToken, JobCreateValidation], createJobs);

  app.put('/api/jobs/:jobId', [authJwt.verifyToken, JobUpdateValidation], updateJobs);

  app.delete('/api/jobs/:jobId', [authJwt.verifyToken], deleteJobs);
};

export default jobRoutes;