import { ZodError } from 'zod';

/**
 * Middleware de validación
 * Valida el body de la request contra un schema de Zod
 * 
 * @param {ZodSchema} schema - Schema de Zod para validar
 * @returns {Function} Middleware de Express
 */
export const validate = (schema) => {
return (req, res, next) => {
try {
    // Validar y parsear el body
    const validatedData = schema.parse(req.body);
    
    // Reemplazar req.body con los datos validados y parseados
    req.body = validatedData;
    
    next();
} catch (error) {
    if (error instanceof ZodError) {
    // Formatear errores de validación de Zod
    const formattedErrors = error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
    }));
    
    return res.status(400).json({
        error: 'Errores de validación',
        details: formattedErrors
    });
    }
    
    // Si no es un error de Zod, pasar al siguiente middleware de error
    next(error);
}
};
};