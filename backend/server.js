require('dotenv').config();
const { app, server } = require('./src/app');
const socketService = require('./src/services/socketService');
const mqttService = require('./src/services/mqttService');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 5000;

console.log('🔄 Initializing services...');

// 1. Initialize WebSocket
socketService.initialize(server);

// 2. Initialize MQTT
mqttService.initialize();

// 3. Sync Database and Start Server
console.log('🔄 Syncing database...');
sequelize.sync({ alter: false }).then(() => {
  console.log('✅ Database synced successfully');
  
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 IoT Dashboard Backend running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/health`);
  });
}).catch(err => {
  console.error('❌ Database Connection Error:', err);
  process.exit(1);
});
