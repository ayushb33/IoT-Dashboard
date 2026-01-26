const { Server } = require('socket.io');

let io;

const initialize = (server) => {
  io = new Server(server, {
    cors: {
      origin: [
        process.env.FRONTEND_URL,  // ✅ From Railway env var
        "https://iot-dashboard-six-psi.vercel.app",  // ✅ Production frontend
        "http://localhost:3000", 
        "http://localhost:5173",
        "http://localhost:5174"
      ].filter(Boolean),  // Remove undefined values
      methods: ["GET", "POST"],
      credentials: true
    },
    transports: ['websocket', 'polling']  // ✅ Add both transports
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
