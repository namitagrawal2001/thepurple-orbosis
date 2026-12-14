import { Router } from 'express';
import Task from '../models/Task.js';

const router = Router();

/**
 * Wraps async route handlers so thrown errors flow to Express errorHandler.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// GET /api/tasks - Display all tasks (newest first)
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json({ success: true, data: tasks });
  })
);

// POST /api/tasks - Add a new task
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { title, description } = req.body || {};

    if (!title || typeof title !== 'string' || !title.trim()) {
      const error = new Error('Task title is required');
      error.statusCode = 400;
      throw error;
    }

    const task = await Task.create({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
    });

    res.status(201).json({ success: true, data: task });
  })
);

// PUT/PATCH /api/tasks/:id - Edit a task or toggle completion
const updateTaskHandler = asyncHandler(async (req, res) => {
  const { title, description, completed } = req.body || {};
  const updates = {};

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      const error = new Error('Task title cannot be empty');
      error.statusCode = 400;
      throw error;
    }
    updates.title = title.trim();
  }

  if (description !== undefined) {
    updates.description = typeof description === 'string' ? description.trim() : '';
  }

  if (completed !== undefined) {
    updates.completed = Boolean(completed);
  }

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  res.json({ success: true, data: task });
});

router.put('/:id', updateTaskHandler);
router.patch('/:id', updateTaskHandler);

// DELETE /api/tasks/:id - Delete a task
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    res.json({ success: true, message: 'Task deleted successfully' });
  })
);

export default router;
