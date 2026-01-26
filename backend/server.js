require('dotenv').config();
const { app, server } = require('./src/app');
const socketService = require('./src/services/socketService');
const mqttService = require('./src/services/mqttService');
const { sequelize, User, Device } = require('./src/models'); // ✅ Import models


const PORT = process.env.PORT || 5000;


console.log('🔄 Initializing services...');


// 1. Initialize WebSocket
socketService.initialize(server);


// 2. Initialize MQTT
mqttService.initialize();


// ✅ Seed Function - Auto-create admin and devices if they don't exist
async function seedDefaultData() {
  try {
    // Check if admin user exists
    const adminExists = await User.findOne({ 
      where: { email: 'admin@iotdashboard.com' } 
    });

    if (!adminExists) {
      // Create admin user (password will be hashed by model hook)
      await User.create({
        username: 'admin',
        email: 'admin@iotdashboard.com',
        password: 'admin123456', // Will be auto-hashed
        role: 'admin'
      });
      
      console.log('✅ Admin user created');
      console.log('   📧 Email: admin@iotdashboard.com');
      console.log('   🔑 Password: admin123456');
    } else {
      console.log('✅ Admin user already exists');
    }

    // Check if devices exist
    const deviceCount = await Device.count();
    
    if (deviceCount === 0) {
      const initialDevices = [
        { device_id: 'temp_01', name: 'Living Room Temp', type: 'temperature', location: 'Floor 1', status: 'online' },
        { device_id: 'temp_02', name: 'Bedroom Temp', type: 'temperature', location: 'Floor 2', status: 'online' },
        { device_id: 'humidity_01', name: 'Living Room Humidity', type: 'humidity', location: 'Floor 1', status: 'online' },
        { device_id: 'motion_01', name: 'Front Door Motion', type: 'motion_detector', location: 'Entrance', status: 'online' },
        { device_id: 'light_01', name: 'Main Hall Light', type: 'actuator', location: 'Floor 1', status: 'online' },
        { device_id: 'light_02', name: 'Bedroom Light', type: 'actuator', location: 'Floor 2', status: 'online' }
      ];

      await Device.bulkCreate(initialDevices);
      console.log(`✅ ${initialDevices.length} initial devices created`);
    } else {
      console.log(`✅ ${deviceCount} devices already exist`);
    }
    
  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
    // Don't exit - let server continue running
  }
}


// 3. Sync Database and Start Server
console.log('🔄 Syncing database...');
sequelize.sync({ alter: false })
  .then(() => {
    console.log('✅ Database synced successfully');
    
    // ✅ Seed default data after sync
    return seedDefaultData();
  })
  .then(() => {
    // Start server
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 IoT Dashboard Backend running on port ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
    });
  })
  .catch(err => {
    console.error('❌ Database Connection Error:', err);
    process.exit(1);
  });
