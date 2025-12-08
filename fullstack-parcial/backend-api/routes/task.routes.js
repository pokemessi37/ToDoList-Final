import express from 'express';
import { 
    getTasks, 
    getAllTasks,
    createTask, 
    updateTask, 
    deleteTask 
} from '../controllers/task.controller.js';
import { verifyToken, isAdmin } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createTaskSchema, updateTaskSchema } from '../validators/schemas.js';

const router = express.Router();

// Todas las rutas de tareas requieren autenticación
router.use(verifyToken);

// GET /api/tasks/all - Obtener todas las tareas (solo admin)
router.get('/all', isAdmin, getAllTasks);

// GET /api/tasks/:userId - Obtener tareas de un usuario específico
router.get('/:userId', getTasks);

// POST /api/tasks - Crear nueva tarea (con validación)
router.post('/', validate(createTaskSchema), createTask);

// PUT /api/tasks/:taskId - Actualizar tarea (con validación)
router.put('/:taskId', validate(updateTaskSchema), updateTask);

// DELETE /api/tasks/:taskId - Eliminar tarea
router.delete('/:taskId', deleteTask);

export default router;