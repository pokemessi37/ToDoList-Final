'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function TasksPage() {
const { user, isAuthenticated, logout, loading, register } = useAuth();
const router = useRouter();
const [tasks, setTasks] = useState([]);
const [allUsers, setAllUsers] = useState([]);
const [newTaskTitle, setNewTaskTitle] = useState('');
const [newTaskUserId, setNewTaskUserId] = useState('');
const [loadingTasks, setLoadingTasks] = useState(true);
const [showDeleteModal, setShowDeleteModal] = useState(false);
const [taskToDelete, setTaskToDelete] = useState(null);
const [showEditModal, setShowEditModal] = useState(false);
const [taskToEdit, setTaskToEdit] = useState(null);
const [editTitle, setEditTitle] = useState('');
const [showCreateUserModal, setShowCreateUserModal] = useState(false);
const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
});

// Redirigir si no está autenticado
useEffect(() => {
    if (!loading && !isAuthenticated) {
    router.push('/');
    }
}, [isAuthenticated, loading, router]);

// Cargar tareas y usuarios
useEffect(() => {
    if (user) {
    fetchTasks();
    fetchUsers();
    }
}, [user]);

// Obtener lista de usuarios (solo admin)
const fetchUsers = async () => {
    try {
    const response = await fetch('http://localhost:5000/api/users');
    const data = await response.json();
    setAllUsers(data);
    } catch (error) {
    console.error('Error al obtener usuarios:', error);
    }
};

// Obtener tareas
const fetchTasks = async () => {
    try {
    setLoadingTasks(true);

    let url;

    if (user.role === 'admin') {
        url = 'http://localhost:5000/api/tasks/all';
    } else {
        url = `http://localhost:5000/api/tasks/${user.id}`;
    }

    const response = await fetch(url);
    const data = await response.json();
    setTasks(data);
    } catch (error) {
    console.error('Error al obtener tareas:', error);
    toast.error('Error al cargar las tareas');
    } finally {
    setLoadingTasks(false);
    }
};

// Crear tarea
const createTask = async (e) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) {
    toast.error('El título de la tarea no puede estar vacío');
    return;
    }

    let targetUserId;
    if (user.role === 'admin') {
    if (!newTaskUserId) {
        toast.error('Debes seleccionar un usuario para la tarea');
        return;
    }
    targetUserId = parseInt(newTaskUserId);
    } else {
    targetUserId = user.id;
    }

    try {
    const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: {
        'Content-Type': 'application/json',
        },
        body: JSON.stringify({
        title: newTaskTitle,
        userId: targetUserId,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        toast.error(data.error || 'Error al crear tarea');
        return;
    }

    toast.success('Tarea creada exitosamente');
    setNewTaskTitle('');
    setNewTaskUserId('');
    fetchTasks();
    } catch (error) {
    console.error('Error al crear tarea:', error);
    toast.error('Error de conexión con el servidor');
    }
};

// Marcar tarea como completa/incompleta
const toggleComplete = async (task) => {
    if (task.userId !== user.id && user.role !== 'admin') {
        toast.error('No puedes modificar tareas de otros usuarios');
        return;
    }

    try {
    const response = await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
        'Content-Type': 'application/json',
        },
        body: JSON.stringify({
        completed: !task.completed,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        toast.error(data.error || 'Error al actualizar tarea');
        return;
    }

    toast.success('Tarea actualizada');
    fetchTasks();
    } catch (error) {
    console.error('Error al actualizar tarea:', error);
    toast.error('Error de conexión con el servidor');
    }
};

// Eliminar tarea
const openDeleteModal = (task) => {
    if (task.userId !== user.id && user.role !== 'admin') {
    toast.error('No puedes eliminar tareas de otros usuarios');
    return;
    }
    setTaskToDelete(task);
    setShowDeleteModal(true);
};

const confirmDelete = async () => {
    if (!taskToDelete) return;

    try {
    const response = await fetch(`http://localhost:5000/api/tasks/${taskToDelete.id}`, {
        method: 'DELETE',
    });

    const data = await response.json();

    if (!response.ok) {
        toast.error(data.error || 'Error al eliminar tarea');
        return;
    }

    toast.success('Tarea eliminada');
    setShowDeleteModal(false);
    setTaskToDelete(null);
    fetchTasks();
    } catch (error) {
    console.error('Error al eliminar tarea:', error);
    toast.error('Error de conexión con el servidor');
    }
};

// Editar tarea
const openEditModal = (task) => {
    if (task.userId !== user.id && user.role !== 'admin') {
    toast.error('No puedes editar tareas de otros usuarios');
    return;
    }
    setTaskToEdit(task);
    setEditTitle(task.title);
    setShowEditModal(true);
};

const confirmEdit = async () => {
    if (!taskToEdit || !editTitle.trim()) {
    toast.error('El título no puede estar vacío');
    return;
    }

    try {
    const response = await fetch(`http://localhost:5000/api/tasks/${taskToEdit.id}`, {
        method: 'PUT',
        headers: {
        'Content-Type': 'application/json',
        },
        body: JSON.stringify({
        title: editTitle,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        toast.error(data.error || 'Error al editar tarea');
        return;
    }

    toast.success('Tarea editada');
    setShowEditModal(false);
    setTaskToEdit(null);
    setEditTitle('');
    fetchTasks();
    } catch (error) {
    console.error('Error al editar tarea:', error);
    toast.error('Error de conexión con el servidor');
    }
};

// Crear usuario (solo admin)
const handleCreateUser = async (e) => {
    e.preventDefault();

    if (user.role !== 'admin') {
    toast.error('Solo los administradores pueden crear usuarios');
    return;
    }

    const success = await register(
    newUser.name,
    newUser.email,
    newUser.password,
    newUser.role
    );

    if (success) {
    setShowCreateUserModal(false);
    setNewUser({ name: '', email: '', password: '', role: 'user' });
    fetchUsers();
    }
};

// Vista de carga
if (loading || !user) {
    return (
    <div className="container">
        <div className="card text-center">
        <h2>Cargando...</h2>
        </div>
    </div>
    );
}

// --- RETURN ---
return (
    <div className="container">
    <div className="header">
        <h1>📋 Mis Tareas</h1>
        <div className="user-info">
        <span>👤 {user.name} (ID: {user.id})</span>
        <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
            {user.role === 'admin' ? 'Administrador' : 'Usuario'}
        </span>
        {user.role === 'admin' && (
            <button
            onClick={() => setShowCreateUserModal(true)}
            className="btn btn-success btn-sm"
            >
            Crear Usuario
            </button>
        )}
        <button onClick={logout} className="btn btn-secondary btn-sm">
            Cerrar Sesión
        </button>
        </div>
    </div>

    {/* Crear Tarea */}
    <div className="card">
        <h2 style={{ marginBottom: '1rem' }}>➕ Crear Nueva Tarea</h2>
        <form
        onSubmit={createTask}
        style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}
        >
        <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Escribe el título de la tarea..."
            style={{
            flex: '2',
            minWidth: '200px',
            padding: '0.75rem',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            }}
        />

        {user.role === 'admin' && (
            <select
            value={newTaskUserId}
            onChange={(e) => setNewTaskUserId(e.target.value)}
            style={{
                flex: '1',
                minWidth: '150px',
                padding: '0.75rem',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
            }}
            >
            <option value="">Seleccionar usuario</option>
            {allUsers.map((u) => (
                <option key={u.id} value={u.id}>
                ID: {u.id} - {u.name} ({u.role})
                </option>
            ))}
            </select>
        )}

        <button type="submit" className="btn btn-primary">
            Agregar Tarea
        </button>
        </form>
    </div>

    {/* Lista de tareas */}
    <div className="card">
        <h2 style={{ marginBottom: '1rem' }}>📝 Mis Tareas</h2>

        {loadingTasks ? (
        <p style={{ textAlign: 'center', color: '#666' }}>
            Cargando tareas...
        </p>
        ) : tasks.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666' }}>
            No tienes tareas aún. ¡Crea una nueva!
        </p>
        ) : (
        <div>
            {tasks.map((task) => (
            <div
                key={task.id}
                className={`task-item ${task.completed ? 'completed' : ''}`}
            >
                <div className="task-content">
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task)}
                    style={{
                    width: '20px',
                    height: '20px',
                    cursor: 'pointer',
                    }}
                />
                <span className="task-title">{task.title}</span>
                {user.role === 'admin' && (
                    <span style={{ fontSize: '0.875rem', color: '#666' }}>
                    (Usuario ID: {task.userId})
                    </span>
                )}
                </div>

                <div className="task-actions">
                <button
                    onClick={() => openEditModal(task)}
                    className="btn btn-sm btn-secondary"
                >
                    ✏️ Editar
                </button>
                <button
                    onClick={() => openDeleteModal(task)}
                    className="btn btn-sm btn-danger"
                >
                    🗑️ Eliminar
                </button>
                </div>
            </div>
            ))}
        </div>
        )}
    </div>

    {/* Modal Eliminar */}
    {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
            <h2>⚠️ Confirmar Eliminación</h2>
            <p style={{ color: '#666' }}>
                ¿Estás seguro de que deseas eliminar la tarea "
                {taskToDelete?.title}"?
            </p>
            </div>
            <div className="modal-actions">
            <button
                onClick={() => setShowDeleteModal(false)}
                className="btn btn-secondary"
            >
                Cancelar
            </button>
            <button onClick={confirmDelete} className="btn btn-danger">
                Eliminar
            </button>
            </div>
        </div>
        </div>
    )}

    {/* Modal Editar */}
    {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
            <h2>✏️ Editar Tarea</h2>
            </div>
            <div className="form-group">
            <label htmlFor="editTitle">Título de la Tarea</label>
            <input
                type="text"
                id="editTitle"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Nuevo título..."
            />
            </div>
            <div className="modal-actions">
            <button
                onClick={() => setShowEditModal(false)}
                className="btn btn-secondary"
            >
                Cancelar
            </button>
            <button onClick={confirmEdit} className="btn btn-primary">
                Guardar Cambios
            </button>
            </div>
        </div>
        </div>
    )}

    {/* Modal Crear Usuario */}
    {showCreateUserModal && (
        <div className="modal-overlay" onClick={() => setShowCreateUserModal(false)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
            <h2>👤 Crear Nuevo Usuario</h2>
            </div>
            <form onSubmit={handleCreateUser}>
            <div className="form-group">
                <label>Nombre</label>
                <input
                type="text"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                required
                />
            </div>

            <div className="form-group">
                <label>Email</label>
                <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                required
                />
            </div>

            <div className="form-group">
                <label>Contraseña</label>
                <input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                required
                />
            </div>

            <div className="form-group">
                <label>Tipo de Usuario</label>
                <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                <option value="user">Usuario Normal</option>
                <option value="admin">Administrador</option>
                </select>
            </div>

            <div className="modal-actions">
                <button
                type="button"
                onClick={() => setShowCreateUserModal(false)}
                className="btn btn-secondary"
                >
                Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                Crear Usuario
                </button>
            </div>
            </form>
        </div>
        </div>
    )}
    </div>
);
}
