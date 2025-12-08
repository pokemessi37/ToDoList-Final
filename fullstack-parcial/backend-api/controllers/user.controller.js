import prisma from '../config/prisma.js';
import { asyncHandler } from '../middleware/errorHandler.middleware.js';

/**
 * Obtener todos los usuarios (sin contraseñas)
 * Solo accesible para administradores
 */
export const getUsers = asyncHandler(async (req, res) => {
// Obtener usuarios de la base de datos sin incluir contraseñas
const users = await prisma.user.findMany({
select: {
    id: true,
    name: true,
    email: true,
    role: true,
    createdAt: true,
    updatedAt: true
},
orderBy: {
    createdAt: 'desc'
}
});

res.json({
status: 'success',
data: {
    users
}
});
});