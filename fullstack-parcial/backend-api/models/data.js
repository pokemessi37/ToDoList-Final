// Base de datos simulada en memoria
export const users = [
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

export const tasks = [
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

// Contadores para IDs autoincrementales
export let nextUserId = 3;
export let nextTaskId = 4;

export const incrementUserId = () => ++nextUserId;
export const incrementTaskId = () => ++nextTaskId;