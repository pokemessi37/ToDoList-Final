import { AppError } from '../utils/errors.js';
import { Prisma } from '@prisma/client';

/**
 * Middleware de manejo centralizado de errores
 * Captura todos los errores y los formatea
 */
export const errorHandler = (err, req, res, next) => {
// Log del error para debugging
console.error('❌ Error capturado:', {
message: err.message,
stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
path: req.path,
method: req.method
});

// Error operacional esperado (AppError)
if (err instanceof AppError) {
return res.status(err.statusCode).json({
    status: 'error',
    message: err.message
});
}

// Errores de Prisma
if (err instanceof Prisma.PrismaClientKnownRequestError) {
return handlePrismaError(err, res);
}

if (err instanceof Prisma.PrismaClientValidationError) {
return res.status(400).json({
    status: 'error',
    message: 'Datos inválidos para la operación de base de datos'
});
}

// Errores de JWT
if (err.name === 'JsonWebTokenError') {
return res.status(401).json({
    status: 'error',
    message: 'Token inválido'
});
}

if (err.name === 'TokenExpiredError') {
return res.status(401).json({
    status: 'error',
    message: 'Token expirado'
});
}

// Error desconocido (500)
return res.status(500).json({
status: 'error',
message: process.env.NODE_ENV === 'production' 
    ? 'Error interno del servidor' 
    : err.message,
...(process.env.NODE_ENV === 'development' && { stack: err.stack })
});
};


//Maneja errores específicos de Prisma

const handlePrismaError = (err, res) => {
switch (err.code) {
case 'P2002':
    // Infraccion de constraint único
    const field = err.meta?.target?.[0] || 'campo';
    return res.status(409).json({
    status: 'error',
    message: `El ${field} ya está en uso`
    });

case 'P2025':
    // Registro no encontrado
    return res.status(404).json({
    status: 'error',
    message: 'Registro no encontrado'
    });

case 'P2003':
    // Infraccion de llave foránea
    return res.status(400).json({
    status: 'error',
    message: 'Referencia inválida a un registro relacionado'
    });

case 'P2014':
    // Infraccion de relación requerida
    return res.status(400).json({
    status: 'error',
    message: 'La operación viola una relación requerida'
    });

default:
    return res.status(500).json({
    status: 'error',
    message: 'Error en la operación de base de datos'
    });
}
};


//Middleware para rutas no encontradas (404)

export const notFoundHandler = (req, res, next) => {
res.status(404).json({
status: 'error',
message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
});
};

/**
 * Wrapper async para controladores
 * Captura errores asíncronos y los pasa al middleware de error
 */
export const asyncHandler = (fn) => {
return (req, res, next) => {
Promise.resolve(fn(req, res, next)).catch(next);
};
};