import authJwt from '../middleware/authJwt.js';
import { createApplications, getApplicationsDetails, updateApplications } from '../controllers/applications.Controller.js';

const applicationsRoutes = (app) => {
  app.get('/api/applications', [authJwt.verifyToken], getApplicationsDetails);

  app.get('/api/applications/:jobId', [authJwt.verifyToken], getApplicationsDetails);

  app.post('/api/applications', [authJwt.verifyToken], createApplications);

  app.put('/api/applications/:jobId', [authJwt.verifyToken], updateApplications);
};

export default applicationsRoutes;