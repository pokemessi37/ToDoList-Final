import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import taskRoutes from './routes/task.routes.js';
import userRoutes from './routes/user.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares esenciales
app.use(express.json());
app.use(cors({
origin: '*',
credentials: true
}));

// Middleware de logging
app.use((req, res, next) => {
console.log(`${req.method} ${req.url}`);
next();
});

// Ruta principal
app.get('/', (req, res) => {
    res.json({ 
    status: 'success',
    message: 'API REST de Tareas con Prisma y JWT',
    version: '2.0.0',
    endpoints: {
    auth: '/api/auth',
    tasks: '/api/tasks',
    users: '/api/users'
}
});
});

// Rutas modulares
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

// Middleware para rutas no encontradas (404)
app.use(notFoundHandler);

// Middleware de manejo centralizado de errores (debe ir al final)
app.use(errorHandler);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`✅ Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`✅ Base de datos: ${process.env.DATABASE_URL ? 'Conectada' : 'No configurada'}`);
    console.log(`✅ JWT configurado: ${process.env.JWT_SECRET ? 'Sí' : 'No'}`);
    console.log(`✅ Validación de datos: Activada (Zod)`);
    console.log(`✅ Manejo de errores: Centralizado`);
});