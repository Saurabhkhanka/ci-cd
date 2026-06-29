require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

// Fail-safe logic: Error out if production database URI is missing
if (!MONGODB_URI && process.env.NODE_ENV === 'production') {
  console.error('CRITICAL ERROR: MONGODB_URI environment variable is missing in production!');
  process.exit(1);
}

const dbUri = MONGODB_URI || 'mongodb://127.0.0.1:27017/todo-local';

mongoose.connect(dbUri)
  .then(() => {
    console.log('Connected to MongoDB successfully');
    
    // In local development, restrict listening to 127.0.0.1 for security.
    // In production environments (like Render), bind to 0.0.0.0 as required by cloud systems.
    const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
    
    app.listen(PORT, host, () => {
      console.log(`Server is running on http://${host}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
