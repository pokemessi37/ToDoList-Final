import express from 'express';
import { register, login } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { registerSchema, loginSchema } from '../validators/schemas.js';

const router = express.Router();

// POST /api/auth/register - Validar y registrar usuario
router.post('/register', validate(registerSchema), register);

// POST /api/auth/login - Validar y hacer login
router.post('/login', validate(loginSchema), login);

export default router;