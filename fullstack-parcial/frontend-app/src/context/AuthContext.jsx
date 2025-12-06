    'use client';

    import { createContext, useContext, useState, useEffect } from 'react';
    import toast from 'react-hot-toast';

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
    const [loading, setLoading] = useState(true);

    // Cargar usuario
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
        try {
            setUser(JSON.parse(storedUser));
        } catch (error) {
            console.error('Error al parsear usuario:', error);
            localStorage.removeItem('user');
        }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
            toast.error(data.error || 'Error al iniciar sesión');
            return false;
        }

        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        toast.success('Sesión iniciada exitosamente');
        return true;
        } catch (error) {
        console.error('Error en login:', error);
        toast.error('Error de conexión con el servidor');
        return false;
        }
    };

    const register = async (name, email, password, role = 'user') => {
        try {
        const response = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, password, role }),
        });

        const data = await response.json();

        if (!response.ok) {
            toast.error(data.error || 'Error al registrar usuario');
            return false;
        }

        toast.success('Usuario registrado exitosamente');
        return true;
        } catch (error) {
        console.error('Error en register:', error);
        toast.error('Error de conexión con el servidor');
        return false;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        toast.success('Sesión cerrada');
    };

    const isAuthenticated = !!user;

    return (
        <AuthContext.Provider
        value={{
            user,
            login,
            register,
            logout,
            isAuthenticated,
            loading,
        }}
        >
        {children}
        </AuthContext.Provider>
    );
    };