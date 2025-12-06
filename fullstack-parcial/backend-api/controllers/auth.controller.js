import { users, incrementUserId } from '../models/data.js';

export const register = (req, res) => {
    try {
    const { name, email, password, role = 'user' } = req.body;

    // Validaciones
    if (!name || !email || !password) {
        return res.status(400).json({ 
            error: 'Todos los campos son requeridos' 
        });
    }

    // Verificar si el email ya existe
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ 
            error: 'El email ya está registrado' 
        });
    }

    // Crear nuevo usuario
    const newUser = {
    id: incrementUserId(),
    name,
    email,
    password,
    role
    };

    users.push(newUser);

    // Devolver usuario sin password
    const { password: _, ...userWithoutPassword } = newUser;
    
    res.status(201).json({ 
    message: 'Usuario registrado exitosamente',
    user: userWithoutPassword 
    });
} catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({ error: 'Error al registrar usuario' });
}
};

export const login = (req, res) => {
try {
    const { email, password } = req.body;

    // Validaciones
    if (!email || !password) {
    return res.status(400).json({ 
        error: 'Email y contraseña son requeridos' 
    });
    }

    // Buscar usuario
    const user = users.find(u => u.email === email);
    
    if (!user) {
    return res.status(401).json({ 
        error: 'Credenciales inválidas' 
    });
    }

    // Verificar contraseña
    if (user.password !== password) {
    return res.status(401).json({ 
        error: 'Credenciales inválidas' 
    });
    }

    // Devolver usuario sin password
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({ 
    message: 'Login exitoso',
    user: userWithoutPassword 
    });
} catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
}
};