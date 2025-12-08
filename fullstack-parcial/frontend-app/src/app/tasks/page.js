'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import apiService from '../../services/api.service';
import TaskItem from '../../components/TaskItem';
import Modal from '../../components/Modal';
import UserHeader from '../../components/UserHeader';

export default function TasksPage() {
const { user, isAuthenticated, logout, loading, register } = useAuth();
const router = useRouter();
const [tasks, setTasks] = useState([]);
const [allUsers, setAllUsers] = useState([]);
const [newTaskTitle, setNewTaskTitle] = useState('');
const [newTaskUserId, setNewTaskUserId] = useState('');
const [loadingTasks, setLoadingTasks] = useState(true);

// Modales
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
    if (user.role === 'admin') {
    fetchUsers();
    }
}
}, [user]);

/**
 * Obtener lista de usuarios (solo admin)
 */
const fetchUsers = async () => {
try {
    const response = await apiService.getUsers();
    setAllUsers(response.data.users);
} catch (error) {
    console.error('Error al obtener usuarios:', error);
    toast.error('Error al cargar usuarios');
}
};

/**
 * Obtener tareas
 */
const fetchTasks = async () => {
try {
    setLoadingTasks(true);

    const response = user.role === 'admin' 
    ? await apiService.getAllTasks()
    : await apiService.getTasks(user.id);

    setTasks(response.data.tasks);
} catch (error) {
    console.error('Error al obtener tareas:', error);
    toast.error('Error al cargar las tareas');
} finally {
    setLoadingTasks(false);
}
};

/**
 * Crear tarea
 */
const createTask = async (e) => {
e.preventDefault();

if (!newTaskTitle.trim()) {
    toast.error('El título de la tarea no puede estar vacío');
    return;
}

const targetUserId = user.role === 'admin' 
    ? parseInt(newTaskUserId) || null
    : user.id;

if (!targetUserId) {
    toast.error('Debes seleccionar un usuario para la tarea');
    return;
}

try {
    await apiService.createTask({
    title: newTaskTitle,
    userId: targetUserId,
    });

    toast.success('Tarea creada exitosamente');
    setNewTaskTitle('');
    setNewTaskUserId('');
    fetchTasks();
} catch (error) {
    console.error('Error al crear tarea:', error);
    toast.error(error.message || 'Error al crear tarea');
}
};

/**
 * Marcar tarea como completa/incompleta
 */
const toggleComplete = async (task) => {
if (task.userId !== user.id && user.role !== 'admin') {
    toast.error('No puedes modificar tareas de otros usuarios');
    return;
}

try {
    await apiService.updateTask(task.id, {
    completed: !task.completed,
    });

    toast.success('Tarea actualizada');
    fetchTasks();
} catch (error) {
    console.error('Error al actualizar tarea:', error);
    toast.error(error.message || 'Error al actualizar tarea');
}
};

/**
 * Eliminar tarea
 */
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
    await apiService.deleteTask(taskToDelete.id);

    toast.success('Tarea eliminada');
    setShowDeleteModal(false);
    setTaskToDelete(null);
    fetchTasks();
} catch (error) {
    console.error('Error al eliminar tarea:', error);
    toast.error(error.message || 'Error al eliminar tarea');
}
};

/**
 * Editar tarea
 */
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
    await apiService.updateTask(taskToEdit.id, {
    title: editTitle,
    });

    toast.success('Tarea editada');
    setShowEditModal(false);
    setTaskToEdit(null);
    setEditTitle('');
    fetchTasks();
} catch (error) {
    console.error('Error al editar tarea:', error);
    toast.error(error.message || 'Error al editar tarea');
}
};

/**
 * Crear usuario (solo admin)
 */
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

return (
<div className="container">
    <UserHeader 
    user={user} 
    onLogout={logout}
    onCreateUser={user.role === 'admin' ? () => setShowCreateUserModal(true) : null}
    />

    {/* Crear Tarea */}
    <div className="card">
    <h2 style={{ marginBottom: '1rem' }}>➕ Crear Nueva Tarea</h2>
    <form onSubmit={createTask} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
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
    <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#666' }}>
        {user.role === 'admin' 
        ? '💡 Selecciona el usuario al que quieres asignar la tarea' 
        : '💡 Las tareas que crees serán asignadas a ti'}
    </p>
    </div>

    {/* Lista de tareas */}
    <div className="card">
    <h2 style={{ marginBottom: '1rem' }}>
        {user.role === 'admin' ? '📝 Todas las Tareas' : '📝 Mis Tareas'}
    </h2>

    {loadingTasks ? (
        <p style={{ textAlign: 'center', color: '#666' }}>Cargando tareas...</p>
    ) : tasks.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666' }}>
        {user.role === 'admin' 
            ? 'No hay tareas en el sistema aún.' 
            : 'No tienes tareas aún. ¡Crea una nueva!'}
        </p>
    ) : (
        <div>
        {tasks.map((task) => (
            <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={toggleComplete}
            onEdit={openEditModal}
            onDelete={openDeleteModal}
            showUserId={user.role === 'admin'}
            />
        ))}
        </div>
    )}
    </div>

    {/* Modal Eliminar */}
    <Modal
    isOpen={showDeleteModal}
    onClose={() => setShowDeleteModal(false)}
    title="⚠️ Confirmar Eliminación"
    onConfirm={confirmDelete}
    confirmText="Eliminar"
    confirmButtonClass="btn-danger"
    >
    <p style={{ color: '#666' }}>
        ¿Estás seguro de que deseas eliminar la tarea "{taskToDelete?.title}"?
    </p>
    </Modal>

    {/* Modal Editar */}
    <Modal
    isOpen={showEditModal}
    onClose={() => setShowEditModal(false)}
    title="✏️ Editar Tarea"
    onConfirm={confirmEdit}
    confirmText="Guardar Cambios"
    >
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
    </Modal>

    {/* Modal Crear Usuario */}
    <Modal
    isOpen={showCreateUserModal}
    onClose={() => setShowCreateUserModal(false)}
    title="👤 Crear Nuevo Usuario"
    >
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
    </Modal>
</div>
);
}