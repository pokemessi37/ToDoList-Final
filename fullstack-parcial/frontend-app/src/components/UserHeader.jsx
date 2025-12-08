'use client';

import PropTypes from 'prop-types';

/**
 * Componente para mostrar información del usuario en el header
 */
const UserHeader = ({ user, onLogout, onCreateUser }) => {
return (
<div className="header">
    <h1>📋 Mis Tareas</h1>
    <div className="user-info">
    <span>👤 {user.name} (ID: {user.id})</span>
    <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
        {user.role === 'admin' ? 'Administrador' : 'Usuario'}
    </span>
    {user.role === 'admin' && onCreateUser && (
        <button 
        onClick={onCreateUser} 
        className="btn btn-success btn-sm"
        >
        Crear Usuario
        </button>
    )}
    <button onClick={onLogout} className="btn btn-secondary btn-sm">
        Cerrar Sesión
    </button>
    </div>
</div>
);
};

// Validación de PropTypes
UserHeader.propTypes = {
user: PropTypes.shape({
id: PropTypes.number.isRequired,
name: PropTypes.string.isRequired,
email: PropTypes.string.isRequired,
role: PropTypes.oneOf(['user', 'admin']).isRequired,
}).isRequired,
onLogout: PropTypes.func.isRequired,
onCreateUser: PropTypes.func,
};

export default UserHeader;