/* eslint-disable import/prefer-default-export */
import { validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import db from '../models/index.js';
import { generateToken } from '../utils/jwt.js';
import { USER_NOT_FOUND, INVALID_PASSWORD } from '../utils/constant.js';

const { User } = db; // Capital 'U' ✅

// eslint-disable-next-line consistent-return
export const login = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: true, message: errors.array() });
    }

    // Fix: Use 'email' and ensure it's trimmed/lowercase
    const { email, password } = req.body;
    console.log('Login attempt for email:', email);

    if (!email || !password) {
      return res.status(400).json({
        error: true,
        message: 'Email and password are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user by email
    const user = await User.findOne({ 
      where: { email: normalizedEmail } 
    });

    console.log('User found in DB:', user ? 'Yes' : 'No');

    if (!user) {
      return res.status(401).json({ error: true, message: USER_NOT_FOUND });
    }

    // Verify password
    const passwordIsValid = bcrypt.compareSync(password, user.password);
    if (!passwordIsValid) {
      return res.status(401).json({ error: true, message: INVALID_PASSWORD });
    }

    // Generate token
    const token = await generateToken(user.id, user.role);

    // Successful response
    res.status(200).json({
      error: false,
      token,
      user: {
        id: user.id,
        email: user.email, // Fix: Changed 'username' to 'email'
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: true, message: 'Internal server error' });
  }
};
