    'use client';

    import { useState } from 'react';
    import { useRouter } from 'next/navigation';
    import { useAuth } from '../../context/AuthContext';
    import Link from 'next/link';

    export default function RegisterPage() {
    const { register } = useAuth();
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'user',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
        alert('Las contraseñas no coinciden');
        return;
        }

        const success = await register(
        formData.name,
        formData.email,
        formData.password,
        formData.role
        );

        if (success) {
        router.push('/');
        }
    };

    const handleChange = (e) => {
        setFormData({
        ...formData,
        [e.target.name]: e.target.value,
        });
    };

    return (
        <div className="container">
        <div className="card" style={{ maxWidth: '500px', margin: '4rem auto' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#667eea' }}>
            📝 Crear Cuenta
            </h1>
            
            <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="name">Nombre</label>
                <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Tu nombre completo"
                required
                />
            </div>

            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="tu@email.com"
                required
                />
            </div>

            <div className="form-group">
                <label htmlFor="password">Contraseña</label>
                <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                />
            </div>

            <div className="form-group">
                <label htmlFor="confirmPassword">Confirmar Contraseña</label>
                <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                />
            </div>

            <div className="form-group">
                <label htmlFor="role">Tipo de Usuario</label>
                <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                >
                <option value="user">Usuario Normal</option>
                <option value="admin">Administrador</option>
                </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Registrarse
            </button>
            </form>

            <div className="text-center mt-2">
            <p style={{ color: '#666' }}>
                ¿Ya tienes cuenta?{' '}
                <Link href="/" className="link">
                Inicia sesión aquí
                </Link>
            </p>
            </div>
        </div>
        </div>
    );
    }