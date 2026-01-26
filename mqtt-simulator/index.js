require('dotenv').config();
const mqtt = require('mqtt');

const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';
const MQTT_CLIENT_ID = process.env.MQTT_CLIENT_ID || `simulator-${Date.now()}`;
const NUM_SENSORS = parseInt(process.env.NUM_SENSORS) || 5;
const NUM_ACTUATORS = parseInt(process.env.NUM_ACTUATORS) || 3;
const PUBLISH_INTERVAL = parseInt(process.env.PUBLISH_INTERVAL_MS) || 5000;
const SIMULATE_ANOMALIES = process.env.SIMULATE_ANOMALIES === 'true';
const ANOMALY_FREQUENCY = parseFloat(process.env.ANOMALY_FREQUENCY) || 0.1;

// Connect to MQTT broker
const client = mqtt.connect(MQTT_BROKER_URL, {
  clientId: MQTT_CLIENT_ID,
  clean: true,
  reconnectPeriod: 1000
});

// Device data stores
const devices = {
  sensors: [],
  actuators: []
};

// Helper: Generate random battery level with variation
function randomBattery(base, variation = 10) {
  const random = base + (Math.random() - 0.5) * variation;
  return parseFloat(Math.max(15, Math.min(100, random)).toFixed(1));
}

// Helper: Calculate battery drain based on device type
function getBatteryDrain(deviceType) {
  const drainRates = {
    'temperature_sensor': 0.05,     // 10x faster for demo
    'humidity_sensor': 0.06,        // 10x faster
    'motion_detector': 0.15,        // 10x faster
    'light_controller': 0.001,      // Keep minimal (AC powered)
    'door_lock': 0.1                // 10x faster
  };
  return drainRates[deviceType] || 0.01;
}


// Initialize devices
function initializeDevices() {
  // Temperature Sensors
  for (let i = 1; i <= NUM_SENSORS; i++) {
    devices.sensors.push({
      device_id: `temp_${String(i).padStart(2, '0')}`,  // ✅ Changed from temp_sensor_${i}
      device_name: `Temperature Sensor ${i}`,
      device_type: 'temperature',  // ✅ Simplified type name
      location: `Room ${String.fromCharCode(64 + i)}`,
      status: 'online',
      battery_level: randomBattery(95, 8),
      battery_drain: getBatteryDrain('temperature_sensor') * (0.8 + Math.random() * 0.4),
      lastValue: 20 + Math.random() * 5,
      trend: Math.random() > 0.5 ? 'up' : 'down'
    });
  }

  // Humidity Sensors
  for (let i = 1; i <= NUM_SENSORS; i++) {
    devices.sensors.push({
      device_id: `humidity_${String(i).padStart(2, '0')}`,  // ✅ Changed from humidity_sensor_${i}
      device_name: `Humidity Sensor ${i}`,
      device_type: 'humidity',  // ✅ Simplified type name
      location: `Room ${String.fromCharCode(64 + i)}`,
      status: 'online',
      battery_level: randomBattery(93, 10),
      battery_drain: getBatteryDrain('humidity_sensor') * (0.8 + Math.random() * 0.4),
      lastValue: 40 + Math.random() * 20,
      trend: Math.random() > 0.5 ? 'up' : 'down'
    });
  }

  // Motion Detectors
  for (let i = 1; i <= NUM_SENSORS; i++) {
    devices.sensors.push({
      device_id: `motion_${String(i).padStart(2, '0')}`,  // ✅ Changed from motion_${i}
      device_name: `Motion Detector ${i}`,
      device_type: 'motion',  // ✅ Simplified type name
      location: `Corridor ${i}`,
      status: 'online',
      battery_level: randomBattery(85, 12),
      battery_drain: getBatteryDrain('motion_detector') * (0.8 + Math.random() * 0.4),
      motion_detected: false,
      motion_probability: 0.05 + Math.random() * 0.15
    });
  }

  // Smart Lights
  for (let i = 1; i <= NUM_ACTUATORS; i++) {
    devices.actuators.push({
      device_id: `light_${String(i).padStart(2, '0')}`,  // ✅ Changed from light_${i}
      device_name: `Smart Light ${i}`,
      device_type: 'light',  // ✅ Simplified type name
      location: `Room ${String.fromCharCode(64 + i)}`,
      status: 'online',
      battery_level: 100,
      battery_drain: 0,
      brightness: 50 + Math.random() * 50,
      power: i % 2 === 0 ? 'on' : 'off'
    });
  }

  // Door Locks
  for (let i = 1; i <= NUM_ACTUATORS; i++) {
    devices.actuators.push({
      device_id: `lock_${String(i).padStart(2, '0')}`,  // ✅ Changed from lock_${i}
      device_name: `Door Lock ${i}`,
      device_type: 'lock',  // ✅ Simplified type name
      location: `Door ${i}`,
      status: 'online',
      battery_level: randomBattery(80, 15),
      battery_drain: getBatteryDrain('door_lock') * (0.8 + Math.random() * 0.4),
      locked: i % 2 === 0
    });
  }
}


// Generate realistic sensor data
function generateSensorData(sensor) {
  let value = sensor.lastValue;
  
  // Add realistic drift with trend
  const delta = (Math.random() - 0.5) * 2;
  const trendInfluence = sensor.trend === 'up' ? 0.1 : -0.1;
  value += delta + trendInfluence;
  
  // Occasionally change trend
  if (Math.random() < 0.05) {
    sensor.trend = sensor.trend === 'up' ? 'down' : 'up';
  }
  
  // Add occasional anomalies
  if (SIMULATE_ANOMALIES && Math.random() < ANOMALY_FREQUENCY) {
    value += (Math.random() - 0.5) * 20; // Large spike
  }
  
  // Constrain values
  if (sensor.device_type === 'temperature_sensor') {
    value = Math.max(15, Math.min(35, value));
  } else if (sensor.device_type === 'humidity_sensor') {
    value = Math.max(20, Math.min(80, value));
  }
  
  sensor.lastValue = value;
  
  // Drain battery with device-specific rate
  sensor.battery_level = parseFloat(
    Math.max(10, sensor.battery_level - sensor.battery_drain).toFixed(1)
  );
  
  return parseFloat(value.toFixed(2)); // Round to 2 decimals
}

// Generate motion detection
function generateMotionData(sensor) {
  // Motion is detected based on probability
  const wasDetected = sensor.motion_detected;
  const isDetected = Math.random() < sensor.motion_probability;
  
  sensor.motion_detected = isDetected;
  
  // Drain battery
  sensor.battery_level = parseFloat(
    Math.max(10, sensor.battery_level - sensor.battery_drain).toFixed(1)
  );
  
  return isDetected;
}

// Publish telemetry
function publishTelemetry() {
  devices.sensors.forEach(sensor => {
    const topic = `iot/devices/${sensor.device_id}/telemetry`;
    let dataPayload = {};
    
    // Generate appropriate data based on sensor type
    if (sensor.device_type === 'temperature_sensor') {
      dataPayload.temperature = generateSensorData(sensor);
    } else if (sensor.device_type === 'humidity_sensor') {
      dataPayload.humidity = generateSensorData(sensor);
    } else if (sensor.device_type === 'motion_detector') {
      dataPayload.motion_detected = generateMotionData(sensor);
    }
    
    const payload = {
      device_id: sensor.device_id,
      device_name: sensor.device_name,
      type: sensor.device_type,
      location: sensor.location,
      data: dataPayload,
      battery_level: sensor.battery_level,
      timestamp: new Date().toISOString()
    };

    client.publish(topic, JSON.stringify(payload), { qos: 1 }, (err) => {
      if (err) console.error('Publish error:', err);
    });
  });

  // Publish actuator status
  devices.actuators.forEach(actuator => {
    const topic = `iot/devices/${actuator.device_id}/status`;
    
    // Drain battery for battery-powered actuators
    if (actuator.battery_drain > 0) {
      actuator.battery_level = parseFloat(
        Math.max(10, actuator.battery_level - actuator.battery_drain).toFixed(1)
      );
    }
    
    const payload = {
      device_id: actuator.device_id,
      device_name: actuator.device_name,
      status: actuator.status,
      battery_level: actuator.battery_level,
      timestamp: new Date().toISOString()
    };

    client.publish(topic, JSON.stringify(payload), { qos: 1 });
  });
}

// Handle incoming commands
function setupCommandHandler() {
  client.subscribe('iot/devices/+/commands', (err) => {
    if (err) console.error('❌ Simulator Subscription Failed:', err);
    else console.log('📡 Simulator is listening for commands...');
  });

  client.on('message', (topic, message) => {
    console.log(`[Simulator] Received on ${topic}: ${message.toString()}`);
    try {
      if (topic.includes('/commands')) {
        const data = JSON.parse(message.toString());
        // Extract device_id from topic: iot/devices/light_3/commands -> light_3
        const device_id = topic.split('/')[2];
        handleCommand(device_id, data);
      }
    } catch (error) {
      console.error('❌ Simulator Error:', error);
    }
  });
}

// Handle commands from backend
function handleCommand(device_id, command) {
  const { command: cmd, parameters } = command;
  const allDevices = [...devices.sensors, ...devices.actuators];
  const device = allDevices.find(d => d.device_id === device_id);

  if (device) {
    console.log(`🎮 Processing command for ${device_id}: ${cmd}`);
    
    // Update state based on command
    if (cmd === 'power_off') {
      device.status = 'offline';
      device.power = 'off';
    }
    if (cmd === 'power_on') {
      device.status = 'online';
      device.power = 'on';
    }
    if (cmd === 'set_brightness' && parameters?.brightness !== undefined) {
      device.brightness = parameters.brightness;
      device.power = 'on';
      device.status = 'online';
    }
    if (cmd === 'lock') {
      device.locked = true;
      // Lock uses more battery
      device.battery_level = parseFloat(Math.max(0, device.battery_level - 0.5).toFixed(1));
    }
    if (cmd === 'unlock') {
      device.locked = false;
      // Unlock uses more battery
      device.battery_level = parseFloat(Math.max(0, device.battery_level - 0.5).toFixed(1));
    }

    // Publish updated status
    const statusPayload = {
      device_id: device.device_id,
      device_name: device.device_name,
      status: device.status,
      battery_level: device.battery_level,
      brightness: device.brightness,
      power: device.power,
      locked: device.locked,
      timestamp: new Date().toISOString()
    };

    client.publish(`iot/devices/${device_id}/status`, JSON.stringify(statusPayload), { qos: 1 });
    console.log(`📡 [Simulator] ${device_id} status updated`);
  } else {
    console.warn(`⚠️  Device ${device_id} not found in simulator`);
  }
}

// Client event handlers
client.on('connect', () => {
  console.log('✅ MQTT Simulator connected');
  console.log(`📊 Simulating ${devices.sensors.length + devices.actuators.length} devices`);
  console.log(`📤 Publishing every ${PUBLISH_INTERVAL}ms`);
  console.log(`🔋 Batteries initialized with realistic variation`);
  
  setupCommandHandler();
  
  // Start publishing
  setInterval(publishTelemetry, PUBLISH_INTERVAL);
});

client.on('error', (err) => {
  console.error('❌ MQTT Error:', err);
});

client.on('disconnect', () => {
  console.log('⚠️  MQTT Disconnected');
});

// Initialize
initializeDevices();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('🛑 Shutting down simulator...');
  client.end();
  process.exit(0);
});

console.log('🚀 IoT MQTT Simulator starting...');
