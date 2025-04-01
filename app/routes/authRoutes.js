import express from 'express';
import { login } from '../controllers/user.controller.js';
// import { validateLogin } from '../Validations/userValidation.js';
import validateLogin from '../Validations/userValidation.js';

const router = express.Router();

router.post('/login', validateLogin, login);

export default router;
