import jwt from 'jsonwebtoken';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';

/**
 * Middleware de autenticación JWT
 * Verifica que el token sea válido y adjunta los datos del usuario al request
 */
export const verifyToken = (req, res, next) => {
try {
// Obtener token del header Authorization
const authHeader = req.headers.authorization;

if (!authHeader) {
    throw new UnauthorizedError('Token no proporcionado');
}

// El formato esperado es: "Bearer TOKEN"
const token = authHeader.split(' ')[1];

if (!token) {
    throw new UnauthorizedError('Formato de token inválido');
}

// Verificar y decodificar el token
const decoded = jwt.verify(token, process.env.JWT_SECRET);

// Adjuntar información del usuario al request
req.user = {
    id: decoded.id,
    email: decoded.email,
    role: decoded.role
};

next();
} catch (error) {
// Si es un error de JWT, pasarlo al error handler
next(error);
}
};

/**
 * Middleware de autorización por rol
 * Verifica que el usuario tenga el rol requerido
 */
export const isAdmin = (req, res, next) => {
if (req.user.role !== 'admin') {
throw new ForbiddenError('Acceso denegado. Se requiere rol de administrador');
}
next();
};