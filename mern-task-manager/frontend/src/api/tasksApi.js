const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || `Request failed with status ${response.status}`);
  }

  return payload;
}

export const tasksApi = {
  async getTasks() {
    const res = await request('/tasks');
    return res.data || [];
  },

  async createTask(task) {
    const res = await request('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
    return res.data;
  },

  async updateTask(id, updates) {
    const res = await request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return res.data;
  },

  async deleteTask(id) {
    return request(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },
};
