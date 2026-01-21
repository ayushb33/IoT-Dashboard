const mqtt = require('mqtt');

const mqttClient = mqtt.connect(process.env.MQTT_BROKER_URL, {
  clientId: process.env.MQTT_CLIENT_ID || 'iot-backend-server',
  clean: true,
  connectTimeout: 4000,
  reconnectPeriod: 1000
});

mqttClient.on('connect', () => {
  console.log('✓ MQTT Connected');
});

mqttClient.on('error', (err) => {
  console.error('✗ MQTT Error:', err);
});

module.exports = mqttClient;
