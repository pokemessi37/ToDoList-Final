    import express from 'express';
    import cors from 'cors';

    const app = express();
    const PORT = 5000;

    app.use(express.json());
    app.use(cors());

    // ========== BASE DE DATOS MOCK ==========
    const users = [
    {
        id: 1,
        name: 'Admin User',
        email: 'admin@test.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        id: 2,
        name: 'Normal User',
        email: 'user@test.com',
        password: 'user123',
        role: 'user'
    }
    ];

    const tasks = [
    {
        id: 1,
        title: 'Tarea de ejemplo 1',
        completed: false,
        userId: 1
    },
    {
        id: 2,
        title: 'Tarea de ejemplo 2',
        completed: true,
        userId: 1
    },
    {
        id: 3,
        title: 'Tarea del usuario normal',
        completed: false,
        userId: 2
    }
    ];

    let nextUserId = 3;
    let nextTaskId = 4;

    app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
    });

    // ========== RUTA PRINCIPAL ==========
    app.get('/', (req, res) => {
    res.json({ message: 'API REST de Tareas funcionando correctamente' });
    });

    // ========== RUTAS DE AUTENTICACIÓN ==========
    app.post('/api/auth/register', (req, res) => {
    try {
        const { name, email, password, role = 'user' } = req.body;

        if (!name || !email || !password) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
        }

        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
        return res.status(400).json({ error: 'El email ya está registrado' });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ error: 'Las contraseñas no coinciden' });
        }

        const newUser = {
        id: ++nextUserId,
        name,
        email,
        password,
        role
        };

        users.push(newUser);

        const { password: _, ...userWithoutPassword } = newUser;
        res.status(201).json({ 
        message: 'Usuario registrado exitosamente',
        user: userWithoutPassword 
        });
    } catch (error) {
        console.error('Error en register:', error);
        res.status(500).json({ error: 'Error al registrar usuario' });
    }
    });

    app.post('/api/auth/login', (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
        return res.status(400).json({ error: 'Email y contraseña son requeridos' });
        }

        const user = users.find(u => u.email === email);
        
        if (!user) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        if (user.password !== password) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const { password: _, ...userWithoutPassword } = user;
        res.json({ 
        message: 'Login exitoso',
        user: userWithoutPassword 
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error al iniciar sesión' });
    }
    });

    // ========== RUTAS DE USUARIOS ==========
    // GET /api/users - Obtener todos los usuarios (sin contraseñas)
    app.get('/api/users', (req, res) => {
    try {
        const usersWithoutPasswords = users.map(({ password, ...user }) => user);
        res.json(usersWithoutPasswords);
    } catch (error) {
        console.error('Error en getUsers:', error);
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
    });

    // ========== RUTAS DE TAREAS ==========
    // GET /api/tasks/all - Obtener todas las tareas
    app.get('/api/tasks/all', (req, res) => {
    try {
        console.log('Obteniendo todas las tareas:', tasks);
        res.json(tasks);
    } catch (error) {
        console.error('Error en getAllTasks:', error);
        res.status(500).json({ error: 'Error al obtener tareas' });
    }
    });

    // GET /api/tasks/:userId - Obtener tareas de un usuario
    app.get('/api/tasks/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        console.log('Obteniendo tareas del usuario:', userId);

        if (!userId) {
        return res.status(400).json({ error: 'userId es requerido' });
        }

        const userTasks = tasks.filter(task => task.userId === parseInt(userId));
        console.log('Tareas encontradas:', userTasks);
        res.json(userTasks);
    } catch (error) {
        console.error('Error en getTasks:', error);
        res.status(500).json({ error: 'Error al obtener tareas' });
    }
    });

    // POST /api/tasks - Crear nueva tarea
    app.post('/api/tasks', (req, res) => {
    try {
        const { title, userId } = req.body;
        console.log('Creando tarea:', { title, userId });

        if (!title || !userId) {
        return res.status(400).json({ error: 'title y userId son requeridos' });
        }

        const newTask = {
        id: ++nextTaskId,
        title,
        completed: false,
        userId: parseInt(userId)
        };

        tasks.push(newTask);
        console.log('Tarea creada:', newTask);
        
        res.status(201).json({ 
        message: 'Tarea creada exitosamente',
        task: newTask 
        });
    } catch (error) {
        console.error('Error en createTask:', error);
        res.status(500).json({ error: 'Error al crear tarea' });
    }
    });

    // PUT /api/tasks/:taskId - Actualizar tarea
    app.put('/api/tasks/:taskId', (req, res) => {
    try {
        const { taskId } = req.params;
        const { title, completed } = req.body;
        console.log('Actualizando tarea:', taskId, { title, completed });

        const taskIndex = tasks.findIndex(t => t.id === parseInt(taskId));
        
        if (taskIndex === -1) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        if (title !== undefined) {
        tasks[taskIndex].title = title;
        }
        if (completed !== undefined) {
        tasks[taskIndex].completed = completed;
        }

        console.log('Tarea actualizada:', tasks[taskIndex]);
        res.json({ 
        message: 'Tarea actualizada exitosamente',
        task: tasks[taskIndex] 
        });
    } catch (error) {
        console.error('Error en updateTask:', error);
        res.status(500).json({ error: 'Error al actualizar tarea' });
    }
    });

    // DELETE /api/tasks/:taskId - Eliminar tarea
    app.delete('/api/tasks/:taskId', (req, res) => {
    try {
        const { taskId } = req.params;
        console.log('Eliminando tarea:', taskId);

        const taskIndex = tasks.findIndex(t => t.id === parseInt(taskId));
        
        if (taskIndex === -1) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        const deletedTask = tasks.splice(taskIndex, 1)[0];
        console.log('Tarea eliminada:', deletedTask);

        res.json({ 
        message: 'Tarea eliminada exitosamente',
        task: deletedTask 
        });
    } catch (error) {
        console.error('Error en deleteTask:', error);
        res.status(500).json({ error: 'Error al eliminar tarea' });
    }
    });

    // ========== MANEJO DE ERRORES ==========
    app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
    });

    // ========== INICIAR SERVIDOR ==========
    app.listen(PORT, () => {
    console.log(`✅ Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`✅ CORS habilitado`);
    console.log(`✅ Usuarios disponibles: ${users.length}`);
    console.log(`✅ Tareas disponibles: ${tasks.length}`);
    });