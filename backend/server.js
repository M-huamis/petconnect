require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const socketIo = require('socket.io');
const connectDB = require('./config/db');
const routes = require('./routes');

// Import upload route
const uploadRoute = require('./routes/upload');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Store active users and their rooms
const activeUsers = new Map();
const userRooms = new Map();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api', routes);

// Serve uploads folder statically
app.use('/uploads', express.static(require('path').join(__dirname, 'uploads')));

// Upload route
app.use('/api/upload', uploadRoute);

// Root route
app.get('/', (req, res) => {
  res.send('Welcome to PetConnect API');
});

// Socket.io connection handling
io.on('connection', (socket) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log('User connected:', socket.id);
  }
  
  // User joins with their ID
  socket.on('user-join', (userId) => {
    activeUsers.set(socket.id, userId);
    socket.userId = userId;
    if (process.env.NODE_ENV !== 'production') {
      console.log(`User ${userId} connected with socket ${socket.id}`);
    }
    
    // Emit user online status only to specific user rooms, not broadcast to all
    // Removed broadcast to reduce CPU usage
  });
  
  // Join user to specific rooms based on their role/activities
  socket.on('join-room', (room) => {
    socket.join(room);
    if (!userRooms.has(socket.userId)) {
      userRooms.set(socket.userId, new Set());
    }
    userRooms.get(socket.userId).add(room);
    if (process.env.NODE_ENV !== 'production') {
      console.log(`User ${socket.id} joined room: ${room}`);
    }
  });
  
  // Leave room
  socket.on('leave-room', (room) => {
    socket.leave(room);
    if (userRooms.has(socket.userId)) {
      userRooms.get(socket.userId).delete(room);
    }
    if (process.env.NODE_ENV !== 'production') {
      console.log(`User ${socket.id} left room: ${room}`);
    }
  });
  
  // Real-time chat message
  socket.on('send-message', (data) => {
    const { roomId, message, senderId, senderName } = data;
    const messageData = {
      roomId,
      message,
      senderId,
      senderName,
      timestamp: new Date(),
      id: Date.now()
    };
    
    // Emit to specific room
    io.to(roomId).emit('receive-message', messageData);
    
    // Also emit to sender for confirmation
    socket.emit('message-sent', messageData);
  });
  
  // Typing indicator
  socket.on('typing', (data) => {
    const { roomId, userId, userName, isTyping } = data;
    socket.to(roomId).emit('user-typing', { userId, userName, isTyping });
  });
  
  // Real-time appointment updates
  socket.on('appointment-update', (data) => {
    const { appointmentId, status, userId, vetId } = data;
    // Notify user and vet
    io.to(`user-${userId}`).to(`vet-${vetId}`).emit('appointment-status-changed', {
      appointmentId,
      status,
      timestamp: new Date()
    });
  });
  
  // Real-time notification
  socket.on('send-notification', (data) => {
    const { userId, notification } = data;
    io.to(`user-${userId}`).emit('new-notification', {
      ...notification,
      timestamp: new Date()
    });
  });
  
  // User location sharing (for pet services)
  socket.on('share-location', (data) => {
    const { userId, location, roomId } = data;
    io.to(roomId).emit('location-update', { userId, location });
  });
  
  socket.on('disconnect', () => {
    if (process.env.NODE_ENV !== 'production') {
      console.log('User disconnected:', socket.id);
    }
    
    // Clean up user data
    if (socket.userId) {
      // Removed broadcast to reduce CPU usage - only emit to specific rooms if needed
      
      // Clean up rooms
      if (userRooms.has(socket.userId)) {
        userRooms.delete(socket.userId);
      }
    }
    
    activeUsers.delete(socket.id);
  });
});

// Make io available to routes
app.set('io', io);

// MongoDB connection
const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});