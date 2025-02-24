import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import jobRoutes from './jobs.routes.js';
import applicationsRoutes from './applications.routes.js';

const applyRoutes = (app) => {
  // simple route
  app.get('/', (req, res) => {
    res.json({
      message: 'Welcome to layoffhelp api Application. Click the link to know more about the endpoints.',
      websiteUrl: 'https://layoffhelp.org/',
      documentationUrl: 'https://documenter.getpostman.com/view/21993237/2sAYX8J1KE'
    });
  });
  

  // routes

  authRoutes(app);
  userRoutes(app);
  jobRoutes(app);
  applicationsRoutes(app);
};

export default applyRoutes;