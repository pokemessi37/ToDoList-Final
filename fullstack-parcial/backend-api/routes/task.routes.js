import express from 'express';
import { 
    getTasks, 
    getAllTasks,
    createTask, 
    updateTask, 
    deleteTask 
} from '../controllers/task.controller.js';

const router = express.Router();

// GET /api/tasks/all - Obtener todas las tareas (para usuarios tipo 'usuario')
router.get('/all', getAllTasks);

// GET /api/tasks/:userId - Obtener tareas de un usuario específico
router.get('/:userId', getTasks);

// POST /api/tasks - Crear nueva tarea
router.post('/', createTask);

// PUT /api/tasks/:taskId - Actualizar tarea
router.put('/:taskId', updateTask);

// DELETE /api/tasks/:taskId - Eliminar tarea
router.delete('/:taskId', deleteTask);

export default router;