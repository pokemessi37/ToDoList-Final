'use client';

import PropTypes from 'prop-types';

/**
 * Componente para mostrar una tarea individual
 */
const TaskItem = ({ 
task, 
onToggleComplete, 
onEdit, 
onDelete, 
showUserId = false 
}) => {
return (
<div className={`task-item ${task.completed ? 'completed' : ''}`}>
    <div className="task-content">
    <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggleComplete(task)}
        style={{ width: '20px', height: '20px', cursor: 'pointer' }}
    />
    <span className="task-title">{task.title}</span>
    {showUserId && (
        <span style={{ fontSize: '0.875rem', color: '#666' }}>
        (Usuario ID: {task.userId})
        </span>
    )}
    </div>
    <div className="task-actions">
    <button
        onClick={() => onEdit(task)}
        className="btn btn-sm btn-secondary"
    >
        ✏️ Editar
    </button>
    <button
        onClick={() => onDelete(task)}
        className="btn btn-sm btn-danger"
    >
        🗑️ Eliminar
    </button>
    </div>
</div>
);
};

// Validación de PropTypes
TaskItem.propTypes = {
task: PropTypes.shape({
id: PropTypes.number.isRequired,
title: PropTypes.string.isRequired,
completed: PropTypes.bool.isRequired,
userId: PropTypes.number.isRequired,
}).isRequired,
onToggleComplete: PropTypes.func.isRequired,
onEdit: PropTypes.func.isRequired,
onDelete: PropTypes.func.isRequired,
showUserId: PropTypes.bool,
};

export default TaskItem;