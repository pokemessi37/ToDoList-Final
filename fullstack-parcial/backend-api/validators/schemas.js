import { z } from 'zod';


//Esquema de validación para registro de usuario

export const registerSchema = z.object({
name: z
.string({
    required_error: 'El nombre es requerido',
    invalid_type_error: 'El nombre debe ser un texto'
})
.min(2, 'El nombre debe tener al menos 2 caracteres')
.max(100, 'El nombre no puede exceder 100 caracteres')
.trim(),

email: z
.string({
    required_error: 'El email es requerido',
    invalid_type_error: 'El email debe ser un texto'
})
.email('Email inválido')
.toLowerCase()
.trim(),

password: z
.string({
    required_error: 'La contraseña es requerida',
    invalid_type_error: 'La contraseña debe ser un texto'
})
.min(6, 'La contraseña debe tener al menos 6 caracteres')
.max(100, 'La contraseña no puede exceder 100 caracteres'),

role: z
.enum(['user', 'admin'], {
    errorMap: () => ({ message: 'El rol debe ser "user" o "admin"' })
})
.default('user')
.optional()
});


//Esquema de validación para login

export const loginSchema = z.object({
email: z
.string({
    required_error: 'El email es requerido',
    invalid_type_error: 'El email debe ser un texto'
})
.email('Email inválido')
.toLowerCase()
.trim(),

password: z
.string({
    required_error: 'La contraseña es requerida',
    invalid_type_error: 'La contraseña debe ser un texto'
})
.min(1, 'La contraseña no puede estar vacía')
});


//Esquema de validación para crear tarea

export const createTaskSchema = z.object({
title: z
.string({
    required_error: 'El título es requerido',
    invalid_type_error: 'El título debe ser un texto'
})
.min(1, 'El título no puede estar vacío')
.max(500, 'El título no puede exceder 500 caracteres')
.trim(),

userId: z
.number({
    required_error: 'El userId es requerido',
    invalid_type_error: 'El userId debe ser un número'
})
.int('El userId debe ser un número entero')
.positive('El userId debe ser un número positivo')
});


//Esquema de validación para actualizar tarea

export const updateTaskSchema = z.object({
title: z
.string({
    invalid_type_error: 'El título debe ser un texto'
})
.min(1, 'El título no puede estar vacío')
.max(500, 'El título no puede exceder 500 caracteres')
.trim()
.optional(),

completed: z
.boolean({
    invalid_type_error: 'El campo completed debe ser booleano'
})
.optional()
}).refine(
(data) => data.title !== undefined || data.completed !== undefined,
{
message: 'Debe proporcionar al menos un campo para actualizar (title o completed)'
}
);