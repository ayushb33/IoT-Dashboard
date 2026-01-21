// backend/src/seeds/seedDatabase.js
const { User, Device, sequelize } = require('../models');
// const bcrypt = require('bcryptjs'); // You can remove this import now

async function seed() {
  try {
    console.log('🌱 Starting Database Seeding...');
    
    await sequelize.sync({ force: true });
    console.log('✓ Tables recreated');

    // FIX: PASS PLAIN TEXT PASSWORD
    // The User model's beforeCreate hook will hash this for you
    await User.create({
      username: 'admin',
      email: 'admin@iotdashboard.com',
      password: 'admin123456', // Changed from hashedPassword to plain text
      role: 'admin'
    });
    
    console.log('✓ Admin user created: admin@iotdashboard.com / admin123456');

    const initialDevices = [
      { device_id: 'temp_01', name: 'Living Room Temp', type: 'temperature', location: 'Floor 1', status: 'online' },
      { device_id: 'light_01', name: 'Main Hall Light', type: 'actuator', location: 'Floor 1', status: 'offline' }
    ];

    for (const dev of initialDevices) {
      await Device.create(dev);
    }
    console.log(`✓ ${initialDevices.length} initial devices registered`);

    console.log('🚀 Seeding Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('✗ Seeding Failed:', err);
    process.exit(1);
  }
}

seed();
