const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path')
const userRoutes = require('./routes/userRoutes');
const helpRequestRoutes = require('./routes/helpRequestRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const messageRoutes = require('./routes/messageRoutes');

const errorHandler = require('./middlewares/errorHandler');
const app = express();



// Middlewares
app.use(express.urlencoded({extended:false}));
app.use(helmet());
//app.use(cors());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/requests', helpRequestRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/messages', messageRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'TimeBank API is running' });
});

// Error handling middleware
app.use(errorHandler);

// Serve static frontend files (React build)
app.use(express.static(path.join(__dirname, "../client/build")));

// Catch-all handler for SPA routing (must be last)
app.use((req, res) => {
  // Skip API routes to avoid conflicts
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ message: 'API endpoint not found' });
  }
  res.sendFile(path.join(__dirname, "../client/build/index.html"));
});



module.exports = app; 