'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import apiService from '../services/api.service';

const AuthContext = createContext();

export const useAuth = () => {
const context = useContext(AuthContext);
if (!context) {
throw new Error('useAuth debe usarse dentro de AuthProvider');
}
return context;
};

export const AuthProvider = ({ children }) => {
const [user, setUser] = useState(null);
const [token, setToken] = useState(null);
const [loading, setLoading] = useState(true);

// Cargar usuario y token desde localStorage al iniciar
useEffect(() => {
const storedUser = localStorage.getItem('user');
const storedToken = localStorage.getItem('token');

if (storedUser && storedToken) {
    try {
    setUser(JSON.parse(storedUser));
    setToken(storedToken);
    } catch (error) {
    console.error('Error al parsear usuario:', error);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    }
}
setLoading(false);
}, []);

/**
 * Login de usuario
 */
const login = async (email, password) => {
try {
    const response = await apiService.login({ email, password });

    // El token ya fue guardado en localStorage por apiService
    const { user: userData, token: userToken } = response.data;
    
    setUser(userData);
    setToken(userToken);
    
    toast.success('Sesión iniciada exitosamente');
    return true;
} catch (error) {
    console.error('Error en login:', error);
    toast.error(error.message || 'Error al iniciar sesión');
    return false;
}
};

/**
 * Registro de usuario
 */
const register = async (name, email, password, role = 'user') => {
try {
    await apiService.register({ name, email, password, role });
    
    toast.success('Usuario registrado exitosamente');
    return true;
} catch (error) {
    console.error('Error en register:', error);
    
    // Manejar errores de validación del backend
    if (error.message.includes('validación')) {
    toast.error('Por favor verifica los datos ingresados');
    } else {
    toast.error(error.message || 'Error al registrar usuario');
    }
    
    return false;
}
};

/**
 * Logout de usuario
 */
const logout = () => {
setUser(null);
setToken(null);
localStorage.removeItem('user');
localStorage.removeItem('token');
toast.success('Sesión cerrada');
};

const isAuthenticated = !!user && !!token;

const value = {
user,
token,
login,
register,
logout,
isAuthenticated,
loading,
};

return (
<AuthContext.Provider value={value}>
    {children}
</AuthContext.Provider>
);
};

// Validación de PropTypes
AuthProvider.propTypes = {
children: PropTypes.node.isRequired,
};