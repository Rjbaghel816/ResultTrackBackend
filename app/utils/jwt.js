import jwt from 'jsonwebtoken';
import { JWT_SECRET, TOKEN_EXPIRATION } from './constant.js';

export const generateToken = (userId, role) => jwt.sign(
  { id: userId, role },
  JWT_SECRET,
  { expiresIn: TOKEN_EXPIRATION }
);

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    throw new Error('Invalid token');
  }
};