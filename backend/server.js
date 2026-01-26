require('dotenv').config();
const { app, server } = require('./src/app');
const socketService = require('./src/services/socketService');
const mqttService = require('./src/services/mqttService');
const { sequelize, User, Device } = require('./src/models');

const PORT = process.env.PORT || 5000;

console.log('🔄 Initializing services...');

// 1. Initialize WebSocket
socketService.initialize(server);

// 2. Initialize MQTT
mqttService.initialize();

// ✅ REMOVED health check - it's now in app.js

// ✅ Seed Function - Auto-create admin and devices if they don't exist
async function seedDefaultData() {
  try {
    // Check if admin user exists
    const adminExists = await User.findOne({ 
      where: { email: 'admin@iotdashboard.com' } 
    });

    if (!adminExists) {
      await User.create({
        username: 'admin',
        email: 'admin@iotdashboard.com',
        password: 'admin123456',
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
        // Temperature sensors
        { device_id: 'temp_01', name: 'Temperature Sensor 1', type: 'temperature', location: 'Living Room', status: 'online' },
        { device_id: 'temp_02', name: 'Temperature Sensor 2', type: 'temperature', location: 'Bedroom', status: 'online' },
        { device_id: 'temp_03', name: 'Temperature Sensor 3', type: 'temperature', location: 'Kitchen', status: 'online' },
        { device_id: 'temp_04', name: 'Temperature Sensor 4', type: 'temperature', location: 'Garage', status: 'online' },
        { device_id: 'temp_05', name: 'Temperature Sensor 5', type: 'temperature', location: 'Basement', status: 'online' },
        
        // Humidity sensors
        { device_id: 'humidity_01', name: 'Humidity Sensor 1', type: 'humidity', location: 'Living Room', status: 'online' },
        { device_id: 'humidity_02', name: 'Humidity Sensor 2', type: 'humidity', location: 'Bedroom', status: 'online' },
        { device_id: 'humidity_03', name: 'Humidity Sensor 3', type: 'humidity', location: 'Bathroom', status: 'online' },
        { device_id: 'humidity_04', name: 'Humidity Sensor 4', type: 'humidity', location: 'Kitchen', status: 'online' },
        { device_id: 'humidity_05', name: 'Humidity Sensor 5', type: 'humidity', location: 'Basement', status: 'online' },
        
        // Motion detectors
        { device_id: 'motion_01', name: 'Motion Detector 1', type: 'motion_detector', location: 'Front Door', status: 'online' },
        { device_id: 'motion_02', name: 'Motion Detector 2', type: 'motion_detector', location: 'Backyard', status: 'online' },
        { device_id: 'motion_03', name: 'Motion Detector 3', type: 'motion_detector', location: 'Hallway', status: 'online' },
        { device_id: 'motion_04', name: 'Motion Detector 4', type: 'motion_detector', location: 'Garage', status: 'online' },
        { device_id: 'motion_05', name: 'Motion Detector 5', type: 'motion_detector', location: 'Staircase', status: 'online' },
        
        // Actuators (lights)
        { device_id: 'light_01', name: 'Smart Light 1', type: 'actuator', location: 'Main Hall', status: 'online' },
        { device_id: 'light_02', name: 'Smart Light 2', type: 'actuator', location: 'Bedroom', status: 'online' }
      ];

      await Device.bulkCreate(initialDevices);
      console.log(`✅ ${initialDevices.length} initial devices created`);
    } else {
      console.log(`✅ ${deviceCount} devices already exist`);
    }
    
  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
  }
}

// 3. Sync Database and Start Server
console.log('🔄 Syncing database...');
sequelize.sync({ alter: false })
  .then(() => {
    console.log('✅ Database synced successfully');
    return seedDefaultData();
  })
  .then(() => {
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 IoT Dashboard Backend running on port ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
    });
  })
  .catch(err => {
    console.error('❌ Database Connection Error:', err);
    process.exit(1);
  });
