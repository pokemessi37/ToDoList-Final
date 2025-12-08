import express from 'express';
import { getUsers } from '../controllers/user.controller.js';
import { verifyToken, isAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

// GET /api/users - Obtener todos los usuarios (solo admin)
router.get('/', verifyToken, isAdmin, getUsers);

export default router;