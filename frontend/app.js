// Determine API Base URL based on where the frontend is running
const API_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://127.0.0.1:3000'
  : 'https://ci-cd-1-xmnj.onrender.com'; // Deployed Render backend URL

// DOM Elements
const taskForm = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const connectionBadge = document.getElementById('connection-badge');
const emptyState = document.getElementById('empty-state');
const loadingState = document.getElementById('loading-state');
const addBtn = document.getElementById('add-btn');

// Update connection badge state
function updateConnectionStatus(status) {
  connectionBadge.className = 'badge'; // Reset classes
  const dot = document.createElement('span');
  dot.className = 'badge-dot';
  const text = document.createElement('span');
  text.className = 'badge-text';

  if (status === 'connected') {
    connectionBadge.classList.add('connected');
    text.textContent = 'Connected';
  } else if (status === 'disconnected') {
    connectionBadge.classList.add('disconnected');
    text.textContent = 'Offline (No Server Connection)';
  } else {
    connectionBadge.classList.add('checking');
    text.textContent = 'Connecting...';
  }

  connectionBadge.replaceChildren(dot, text);
}

// Fetch all tasks from Backend
async function fetchTasks() {
  showLoading(true);
  try {
    const response = await fetch(`${API_URL}/tasks`);
    if (!response.ok) throw new Error('Failed to fetch tasks');
    
    const tasks = await response.json();
    updateConnectionStatus('connected');
    renderTasks(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    updateConnectionStatus('disconnected');
    showEmptyState(true);
  } finally {
    showLoading(false);
  }
}

// Add a new task
async function addTask(title) {
  try {
    addBtn.disabled = true;
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title }),
    });

    if (!response.ok) throw new Error('Failed to add task');
    
    const newTask = await response.json();
    
    // Add to task list in UI
    const taskElement = createTaskElement(newTask);
    taskList.insertBefore(taskElement, taskList.firstChild);
    
    showEmptyState(false);
    taskInput.value = '';
    updateConnectionStatus('connected');
  } catch (error) {
    console.error('Error adding task:', error);
    updateConnectionStatus('disconnected');
  } finally {
    addBtn.disabled = false;
  }
}

// Delete a task
async function deleteTask(id, taskElement) {
  try {
    const response = await fetch(`${API_URL}/tasks/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) throw new Error('Failed to delete task');
    
    // Add slide-out exit animation
    taskElement.style.opacity = '0';
    taskElement.style.transform = 'translateX(-20px)';
    
    setTimeout(() => {
      taskElement.remove();
      if (taskList.children.length === 0) {
        showEmptyState(true);
      }
    }, 300);
    
    updateConnectionStatus('connected');
  } catch (error) {
    console.error('Error deleting task:', error);
    updateConnectionStatus('disconnected');
  }
}

// Create individual task list element using safe DOM APIs (No innerHTML)
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item';
  li.dataset.id = task._id;

  const span = document.createElement('span');
  span.className = 'task-title';
  span.textContent = task.title;

  const button = document.createElement('button');
  button.className = 'delete-btn';
  button.title = 'Delete Task';

  // Safe SVG insertion using DOMParser (Standard Secure Coding recommendation)
  const svgString = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7M10 11V17M14 11V17M15 7V4C15 3.44772 14.5523 3 14 3H10C9.44772 3 9 3.44772 9 4V7M4 7H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
  const parser = new DOMParser();
  const svgDoc = parser.parseFromString(svgString, 'image/svg+xml');
  const svgElement = svgDoc.documentElement;
  button.appendChild(svgElement);

  button.addEventListener('click', () => deleteTask(task._id, li));

  li.appendChild(span);
  li.appendChild(button);
  
  return li;
}

// Render all tasks to the DOM
function renderTasks(tasks) {
  taskList.replaceChildren(); // Safely clear container
  
  if (tasks.length === 0) {
    showEmptyState(true);
    return;
  }
  
  showEmptyState(false);
  tasks.forEach(task => {
    const taskElement = createTaskElement(task);
    taskList.appendChild(taskElement);
  });
}

// Helper to show/hide loading state
function showLoading(show) {
  if (show) {
    loadingState.classList.remove('hidden');
    taskList.classList.add('hidden');
  } else {
    loadingState.classList.add('hidden');
    taskList.classList.remove('hidden');
  }
}

// Helper to show/hide empty state
function showEmptyState(show) {
  if (show) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }
}

// Form submit event handler
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  if (title) {
    addTask(title);
  }
});

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
  fetchTasks();
});
