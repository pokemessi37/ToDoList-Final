
//Clase base para errores personalizados de la aplicación

export class AppError extends Error {
constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Error esperado/controlado
    
    Error.captureStackTrace(this, this.constructor);
}
}


//Error 400 - Bad Request

export class BadRequestError extends AppError {
constructor(message = 'Solicitud incorrecta') {
    super(message, 400);
}
}


//Error 401 - Unauthorized

export class UnauthorizedError extends AppError {
constructor(message = 'No autorizado') {
    super(message, 401);
}
}


//Error 403 - Forbidden

export class ForbiddenError extends AppError {
constructor(message = 'Acceso denegado') {
    super(message, 403);
}
}


//Error 404 - Not Found

export class NotFoundError extends AppError {
constructor(message = 'Recurso no encontrado') {
    super(message, 404);
}
}


//Error 409 - Conflict

export class ConflictError extends AppError {
constructor(message = 'Conflicto con el estado actual') {
    super(message, 409);
}
}


//Error 500 - Internal Server Error

export class InternalServerError extends AppError {
constructor(message = 'Error interno del servidor') {
    super(message, 500);
}
}