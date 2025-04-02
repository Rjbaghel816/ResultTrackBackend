// import { validationResult } from 'express-validator';
// import bcrypt from 'bcryptjs';
// import db from '../models/index.js';
// import { generateToken } from '../utils/jwt.js';
// import { USER_NOT_FOUND, INVALID_PASSWORD } from '../utils/constant.js';

// const { User } = db;

// export const login = async (req, res) => {
//   try {
//     // Validate request
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//       return res.status(400).json({ error: true, message: errors.array() });
//     }

//     // Debugging logs (Check request body)
//     console.log('Login request received:', req.body);

//     // Destructure email and password
//     const { email, password } = req.body;

//     // Check if email exists in request
//     if (!email || !password) {
//       return res.status(400).json({ 
//         error: true,
//         message: 'Email and password are required' 
//       });
//     }

//     // Find user by email
//     const user = await User.findOne({ where: { email } });

//     if (!user) {
//       console.log('User not found for email:', email);
//       return res.status(404).json({ error: true, message: USER_NOT_FOUND });
//     }

//     // Verify password
//     const passwordIsValid = bcrypt.compareSync(password, user.password);
//     if (!passwordIsValid) {
//       console.log('Invalid password attempt for email:', email);
//       return res.status(401).json({ error: true, message: INVALID_PASSWORD });
//     }

//     // Generate token
//     const token = await generateToken(user.id, user.role);

//     // Successful response
//     console.log('Login successful for:', email);
//     return res.status(200).json({
//       error: false,
//       token,
//       user: {
//         id: user.id,
//         email: user.email,
//         role: user.role
//       }
//     });

//   } catch (err) {
//     console.error('Login error:', err);
//     return res.status(500).json({ error: true, message: 'Internal server error' });
//   }
// };
