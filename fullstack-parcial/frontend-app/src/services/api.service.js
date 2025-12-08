/**
 * Servicio centralizado de API con interceptores JWT
 * Maneja automáticamente la inyección del token y errores 401
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/**
 * Obtener token del localStorage
 */
const getToken = () => {
if (typeof window !== 'undefined') {
return localStorage.getItem('token');
}
return null;
};

/**
 * Eliminar token del localStorage
 */
const removeToken = () => {
if (typeof window !== 'undefined') {
localStorage.removeItem('token');
localStorage.removeItem('user');
}
};

/**
 * Configuración base de fetch con token JWT
 */
const fetchWithAuth = async (url, options = {}) => {
const token = getToken();

// Configuración por defecto
const config = {
headers: {
    'Content-Type': 'application/json',
    ...options.headers,
},
...options,
};

// Inyectar token si existe
if (token) {
config.headers['Authorization'] = `Bearer ${token}`;
}

try {
const response = await fetch(`${API_BASE_URL}${url}`, config);

// Interceptor para errores 401 (token inválido/expirado)
if (response.status === 401) {
    // Cerrar sesión automáticamente
    removeToken();
    
    // Redirigir al login
    if (typeof window !== 'undefined') {
    window.location.href = '/';
    }
    
    throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
}

// Parsear respuesta JSON
const data = await response.json();

// Si la respuesta no es ok, lanzar error con el mensaje del servidor
if (!response.ok) {
    throw new Error(data.message || data.error || 'Error en la petición');
}

return data;
} catch (error) {
console.error('Error en API request:', error);
throw error;
}
};

/**
 * API Service con métodos CRUD
 */
const apiService = {
// ========== AUTH ==========

/**
 * Registro de usuario
 */
register: async (userData) => {
return fetchWithAuth('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
});
},

/**
 * Login de usuario
 */
login: async (credentials) => {
const response = await fetchWithAuth('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
});

// Guardar token si el login es exitoso
if (response.data?.token) {
    if (typeof window !== 'undefined') {
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    }
}

return response;
},

// ========== TASKS ==========

/**
 * Obtener tareas de un usuario
 */
getTasks: async (userId) => {
return fetchWithAuth(`/api/tasks/${userId}`);
},

/**
 * Obtener todas las tareas (admin)
 */
getAllTasks: async () => {
return fetchWithAuth('/api/tasks/all');
},

/**
 * Crear nueva tarea
 */
createTask: async (taskData) => {
return fetchWithAuth('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData),
});
},

/**
 * Actualizar tarea
 */
updateTask: async (taskId, updates) => {
return fetchWithAuth(`/api/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
});
},

/**
 * Eliminar tarea
 */
deleteTask: async (taskId) => {
return fetchWithAuth(`/api/tasks/${taskId}`, {
    method: 'DELETE',
});
},

// ========== USERS ==========

/**
 * Obtener todos los usuarios (admin)
 */
getUsers: async () => {
return fetchWithAuth('/api/users');
},
};

export default apiService;