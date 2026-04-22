// server.js - Main entry point for the Express server
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

// Import routers
const pagesRouter = require('./routes/pages');
const postsRouter = require('./routes/posts');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

// connect to MongoDB
async function connectToDatabase() {
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI is missing. Create a .env file in backend/ before testing database features.');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: 'blog' });
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
  }
}

// Middleware
app.locals.publicDir = publicDir;
app.use(express.json());
app.use(express.static(publicDir));

// Routes
app.use('/', pagesRouter);
app.use('/api/posts', postsRouter);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).sendFile(path.join(publicDir, '404.html'));
});

// Global error handler
app.use((error, req, res, next) => {
  console.error(error.stack);
  res.status(500).sendFile(path.join(publicDir, '500.html'));
});

// Start the server after connecting to the database
connectToDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
});