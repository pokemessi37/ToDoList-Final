import { tasks, incrementTaskId } from '../models/data.js';

export const getTasks = (req, res) => {
try {
    const { userId } = req.params;

    if (!userId) {
    return res.status(400).json({ 
        error: 'userId es requerido' 
    });
    }

    // Filtrar tareas del usuario
    const userTasks = tasks.filter(task => task.userId === parseInt(userId));
    
    res.json(userTasks);
} catch (error) {
    console.error('Error en getTasks:', error);
    res.status(500).json({ error: 'Error al obtener tareas' });
}
};

export const getAllTasks = (req, res) => {
try {
    // Devolver las tareas
    res.json(tasks);
} catch (error) {
    console.error('Error en getAllTasks:', error);
    res.status(500).json({ error: 'Error al obtener tareas' });
}
};

export const createTask = (req, res) => {
try {
    const { title, userId } = req.body;

    if (!title || !userId) {
    return res.status(400).json({ 
        error: 'title y userId son requeridos' 
    });
    }

    const newTask = {
    id: incrementTaskId(),
    title,
    completed: false,
    userId: parseInt(userId)
    };

    tasks.push(newTask);
    
    res.status(201).json({ 
    message: 'Tarea creada exitosamente',
    task: newTask 
    });
} catch (error) {
    console.error('Error en createTask:', error);
    res.status(500).json({ error: 'Error al crear tarea' });
}
};

export const updateTask = (req, res) => {
try {
    const { taskId } = req.params;
    const { title, completed } = req.body;

    const taskIndex = tasks.findIndex(t => t.id === parseInt(taskId));
    
    if (taskIndex === -1) {
    return res.status(404).json({ 
        error: 'Tarea no encontrada' 
    });
    }

    // Actualizar solo los campos proporcionados
    if (title !== undefined) {
    tasks[taskIndex].title = title;
    }
    if (completed !== undefined) {
    tasks[taskIndex].completed = completed;
    }

    res.json({ 
    message: 'Tarea actualizada exitosamente',
    task: tasks[taskIndex] 
    });
} catch (error) {
    console.error('Error en updateTask:', error);
    res.status(500).json({ error: 'Error al actualizar tarea' });
}
};

export const deleteTask = (req, res) => {
try {
    const { taskId } = req.params;

    const taskIndex = tasks.findIndex(t => t.id === parseInt(taskId));
    
    if (taskIndex === -1) {
    return res.status(404).json({ 
        error: 'Tarea no encontrada' 
    });
    }

    const deletedTask = tasks.splice(taskIndex, 1)[0];

    res.json({ 
    message: 'Tarea eliminada exitosamente',
    task: deletedTask 
    });
} catch (error) {
    console.error('Error en deleteTask:', error);
    res.status(500).json({ error: 'Error al eliminar tarea' });
}
};