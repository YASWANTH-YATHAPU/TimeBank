require('dotenv').config({path:'./confidential.env'});
const mongoose = require('mongoose');
const app = require('./app');

const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server, { 
  cors: { 
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  } 
});

app.set('io', io); // Make io accessible in controllers

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;

// Socket.IO logic
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Join a chat room for a specific help request
  socket.on('join_room', (request_id) => {
    socket.join(request_id.toString());
    console.log(`User ${socket.id} joined room: ${request_id}`);
  });

  // Leave a chat room
  socket.on('leave_room', (request_id) => {
    socket.leave(request_id.toString());
    console.log(`User ${socket.id} left room: ${request_id}`);
  });

  // Handle user typing indicator
  socket.on('typing', (data) => {
    socket.to(data.request_id.toString()).emit('user_typing', {
      user_id: data.user_id,
      username: data.username
    });
  });

  // Handle user stopped typing
  socket.on('stop_typing', (data) => {
    socket.to(data.request_id.toString()).emit('user_stop_typing', {
      user_id: data.user_id
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Socket.IO server is ready for real-time messaging`);
  });
})
.catch((err) => {
  console.error('Failed to connect to MongoDB', err);
  process.exit(1);
}); 