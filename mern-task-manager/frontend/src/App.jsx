import { useEffect, useState } from 'react';
import { tasksApi } from './api/tasksApi';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const loadTasks = async () => {
    try {
      setError('');
      setLoading(true);
      const data = await tasksApi.getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Could not load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      const created = await tasksApi.createTask({
        title: title.trim(),
        description: description.trim(),
      });
      setTasks((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message || 'Failed to add task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleCompleted = async (task) => {
    try {
      setError('');
      const updated = await tasksApi.updateTask(task._id, {
        completed: !task.completed,
      });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? updated : t)));
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  };

  const startEditing = (task) => {
    setEditingId(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setError('');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
  };

  const handleSaveEdit = async (id) => {
    if (!editTitle.trim()) {
      setError('Task title cannot be empty.');
      return;
    }

    try {
      setError('');
      const updated = await tasksApi.updateTask(id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
      cancelEditing();
    } catch (err) {
      setError(err.message || 'Failed to save task changes.');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      setError('');
      await tasksApi.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <h1>Task Manager</h1>
          <p className="subtitle">
            {tasks.length} total · {completedCount} completed
          </p>
        </header>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button type="button" className="btn-link" onClick={() => setError('')}>
              Dismiss
            </button>
          </div>
        )}

        <form className="task-form" onSubmit={handleAddTask}>
          <input
            type="text"
            placeholder="Task title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            disabled={submitting}
          />
          <textarea
            placeholder="Optional description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            maxLength={1000}
            disabled={submitting}
          />
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Task'}
          </button>
        </form>

        <div className="filters">
          {['all', 'active', 'completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`filter-btn ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab[0].toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="empty-state">Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <p className="empty-state">No tasks found.</p>
        ) : (
          <ul className="task-list">
            {filteredTasks.map((task) => {
              const isEditing = editingId === task._id;
              return (
                <li key={task._id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                  {isEditing ? (
                    <div className="edit-box">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        maxLength={200}
                      />
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        rows={2}
                        maxLength={1000}
                      />
                      <div className="actions">
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => handleSaveEdit(task._id)}
                        >
                          Save
                        </button>
                        <button type="button" className="btn-secondary" onClick={cancelEditing}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <label className="task-main">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => handleToggleCompleted(task)}
                        />
                        <div className="task-text">
                          <span className="task-title">{task.title}</span>
                          {task.description && (
                            <p className="task-desc">{task.description}</p>
                          )}
                        </div>
                      </label>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => startEditing(task)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-danger"
                          onClick={() => handleDeleteTask(task._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
