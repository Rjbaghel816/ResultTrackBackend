import authRoutes from './authRoutes.js';
import userRoutes from './user.routes.js';
import issuesRoutes from './issuesRoutes.js';
import resultRoutes from './resultRoutes.js';
import messageRoutes from './messageRoutes.js';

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

app.use('/api/auth', authRoutes);
  app.use('/api/issues', issuesRoutes);
  app.use('/api/results', resultRoutes);
  app.use('/api/messages', messageRoutes);
  userRoutes(app);
};

export default applyRoutes;