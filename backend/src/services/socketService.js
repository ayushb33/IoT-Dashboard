// backend/src/services/socketService.js
const { Server } = require('socket.io');

let io;

const initialize = (server) => {
  io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:3000", 
        "http://localhost:5173",  // ✅ Vite default port
        "http://localhost:5174"
      ],
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log(`✅ Client connected: ${socket.id}`);
    
    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });

  console.log('✅ Socket.IO server initialized');
  return io;
};

const broadcast = (event, data) => {
  if (io) {
    console.log(`📡 Broadcasting event: ${event}`, JSON.stringify(data));
    io.emit(event, data);
  } else {
    console.error('❌ Socket.io not initialized. Cannot broadcast.');
  }
};

module.exports = { initialize, broadcast };
