const express = require('express');
const cors = require('cors');
const Task = require('./models/Task');

const app = express();

// Middlewares
app.use(express.json());

// Strict CORS setup avoiding wildcard '*'
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:8080',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow local file protocol (origin is null or file://) for local index.html double-click
    if (!origin || origin === 'null' || origin.startsWith('file://')) {
      return callback(null, true);
    }
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }
    // Allow any local development server port
    if (/^https?:\/\/localhost:\d+$/.test(origin) || /^https?:\/\/127\.0\.0\.1:\d+$/.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  }
}));

// Basic Security Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

// Routes
// 1. GET /tasks - Get all tasks
app.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (err) {
    // TODO(security): Log detailed error internally, don't expose db details to user
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// 2. POST /tasks - Create a task
app.post('/tasks', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required and must be a string' });
    }

    const newTask = new Task({ title: title.trim() });
    await newTask.save();
    res.status(201).json(newTask);
  } catch (err) {
    // TODO(security): Log detailed error internally
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// 3. DELETE /tasks/:id - Delete a task
app.delete('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (err) {
    // TODO(security): Log detailed error internally
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = app;
