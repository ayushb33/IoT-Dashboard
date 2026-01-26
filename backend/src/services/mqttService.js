const mqtt = require('../config/mqtt');
const { Device, Telemetry, Command } = require('../models');
const socketService = require('./socketService');

class MqttService {
  async initialize() {
    // Subscribe to device telemetry
    mqtt.subscribe('iot/devices/+/telemetry', (err) => {
      if (err) console.error('Subscribe error:', err);
    });

    // Subscribe to command responses
    mqtt.subscribe('iot/devices/+/command-response', (err) => {
      if (err) console.error('Subscribe error:', err);
      else console.log('📡 Backend listening for status updates');
    });

    // Subscribe to device status
    mqtt.subscribe('iot/devices/+/status', (err) => {
      if (err) console.error('Subscribe error:', err);
    });

    mqtt.on('message', this.handleMessage.bind(this));
  }

  async handleMessage(topic, message) {
    console.log(`MQTT Received: ${topic} -> ${message.toString()}`);
    try {
      const data = JSON.parse(message.toString());

      if (topic.includes('/telemetry')) {
        await this.handleTelemetry(data);
      } else if (topic.includes('/command-response')) {
        await this.handleCommandResponse(data);
      } else if (topic.includes('/status')) {
        await this.handleStatusUpdate(data);
      }
    } catch (error) {
      console.error('Error handling MQTT message:', error);
    }
  }

  async handleTelemetry(data) {
    // Support both formats: deviceId (from simulator) and device_id (from real devices)
    const device_id = data.device_id || data.deviceId;
    const device_name = data.device_name || data.deviceName || `Device ${device_id}`;
    const type = data.type || data.deviceType || 'sensor';
    const location = data.location || 'Unknown';
    const battery_level = data.battery_level || data.batteryLevel || 100;
    const timestamp = data.timestamp || new Date();
    
    // Extract metrics - handle both formats
    let metrics = {};
    if (data.data) {
      // Format 1: { data: { temperature: 25, humidity: 60 } }
      metrics = data.data;
    } else if (data.metric && data.value !== undefined) {
      // Format 2: { metric: "temperature", value: 25 }
      metrics[data.metric] = data.value;
    }

    if (!device_id) {
      console.error('❌ No device_id in telemetry data:', data);
      return;
    }

    // REGISTER DEVICE IF NEW
    await Device.findOrCreate({
      where: { device_id },
      defaults: {
        name: device_name,
        type: type,
        location: location,
        status: 'online',
        battery_level: battery_level
      }
    });

    // UPDATE EXISTING 
    await Device.update(
      { status: 'online', battery_level, last_seen: new Date() },
      { where: { device_id } }
    );

    // Store telemetry
    for (const [metric_type, value] of Object.entries(metrics)) {
      if (value !== null && value !== undefined) {
        await Telemetry.create({
          device_id,
          metric_type,
          value: typeof value === 'object' ? JSON.stringify(value) : parseFloat(value) || 0,
          unit: data.unit || this.getUnit(metric_type),
          timestamp: new Date(timestamp),
          raw_data: data
        });
      }
    }

    // ✅ Broadcast via WebSocket
    console.log('📡 Broadcasting telemetry update:', { device_id, metrics, battery_level });
    socketService.broadcast('telemetry_update', { 
      device_id, 
      metrics, 
      battery_level, 
      timestamp: new Date(),
      location,
      type
    });
  }

  async handleCommandResponse(data) {
    const { command_id, status, message } = data;

    await Command.update(
      { status, message, executed_at: new Date() },
      { where: { command_id } }
    );

    socketService.broadcast('command_response', data);
  }

  async handleStatusUpdate(data) {
    const { device_id, device_name, status, battery_level } = data;

    await Device.findOrCreate({
      where: { device_id },
      defaults: { 
        name: device_name, 
        status: status, 
        type: 'actuator',
        battery_level: battery_level || 100
      }
    });

    // Update status AND battery_level
    const updateData = { 
      status, 
      last_seen: new Date() 
    };
    
    if (battery_level !== undefined) {
      updateData.battery_level = battery_level;
    }

    await Device.update(updateData, { where: { device_id } });

    socketService.broadcast('status_update', { device_id, status, battery_level });
  }

  async sendCommand(device_id, command, parameters = {}) {
    const topic = `iot/devices/${device_id}/commands`;
    const payload = JSON.stringify({
      command,
      parameters,
      timestamp: new Date().toISOString()
    });

    console.log(`Attempting to publish to: ${topic}`);

    return new Promise((resolve, reject) => {
      mqtt.publish(topic, payload, { qos: 1 }, (err) => {
        if (err) {
          console.error(`MQTT Publish Fail:`, err);
          reject(err);
        } else {
          console.log(`✓ Command Published: ${topic}`);
          resolve();
        }
      });
    });
  }

  getUnit(metric_type) {
    const units = {
      temperature: '°C',
      humidity: '%',
      brightness: '%',
      co2: 'ppm',
      motion: 'detected'
    };
    return units[metric_type] || '';
  }
}

module.exports = new MqttService();
