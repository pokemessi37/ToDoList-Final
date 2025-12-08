import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
console.log('Iniciando seed de la base de datos...');

// Limpiar datos existentes
await prisma.task.deleteMany();
await prisma.user.deleteMany();

// Hashear contraseñas
const adminPassword = await bcrypt.hash('admin123', 10);
const userPassword = await bcrypt.hash('user123', 10);

// Crear usuarios
const admin = await prisma.user.create({
data: {
    name: 'Admin User',
    email: 'admin@test.com',
    password: adminPassword,
    role: 'admin'
}
});

const normalUser = await prisma.user.create({
data: {
    name: 'Normal User',
    email: 'user@test.com',
    password: userPassword,
    role: 'user'
}
});

console.log('✅ Usuarios creados:', { admin, normalUser });

// Crear tareas para el admin
const adminTasks = await prisma.task.createMany({
data: [
    {
    title: 'Tarea de ejemplo 1 del Admin',
    completed: false,
    userId: admin.id
    },
    {
    title: 'Tarea de ejemplo 2 del Admin',
    completed: true,
    userId: admin.id
    },
    {
    title: 'Tarea completada del Admin',
    completed: true,
    userId: admin.id
    }
]
});

// Crear tareas para el usuario normal
const userTasks = await prisma.task.createMany({
data: [
    {
    title: 'Tarea del usuario normal 1',
    completed: false,
    userId: normalUser.id
    },
    {
    title: 'Tarea del usuario normal 2',
    completed: false,
    userId: normalUser.id
    }
]
});

console.log('✅ Tareas creadas:', { 
adminTasks: adminTasks.count, 
userTasks: userTasks.count 
});

console.log('🎉 Seed completado exitosamente!');
console.log('\nCredenciales de prueba:');
console.log('Admin: admin@test.com / admin123');
console.log('Usuario: user@test.com / user123');
}

main()
.catch((e) => {
console.error('❌ Error en seed:', e);
process.exit(1);
})
.finally(async () => {
await prisma.$disconnect();
});