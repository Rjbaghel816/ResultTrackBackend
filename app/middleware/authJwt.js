/* eslint-disable consistent-return */
import db from '../models/index.js';
import { verifyToken } from '../utils/jwt.js';

const { user: User } = db;

const verifyTokenMiddleware = async (req, res, next) => {
  try {
    const token = req.headers['x-access-token'] || req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        error: true,
        message: 'Access denied. No token provided.' 
      });
    }

    const decoded = await verifyToken(token);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({ 
      error: true,
      message: 'Invalid or expired token' 
    });
  }
};

const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.userId);
    
    if (!user) {
      return res.status(404).json({ 
        error: true,
        message: 'User not found' 
      });
    }

    if (user.role === 'admin') {
      next();
    } else {
      return res.status(403).json({ 
        error: true,
        message: 'Access denied. Admin privileges required.' 
      });
    }
  } catch (error) {
    return res.status(500).json({ 
      error: true,
      message: error.message 
    });
  }
};

const authJwt = {
  verifyToken: verifyTokenMiddleware,
  isAdmin
};

export default authJwt;