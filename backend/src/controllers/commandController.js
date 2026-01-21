const { Command } = require('../models');
const mqttService = require('../services/mqttService');

// Ensure this matches the route import name exactly
exports.sendCommand = async (req, res) => {
  console.log("RECEIVED COMMAND REQUEST:", req.body); // Add this log!
  const { device_id, command, parameters } = req.body;
  try {
    // AWAIT the command sending process
    await mqttService.sendCommand(device_id, command, parameters);
    
    // Create a record in your database for history
    await Command.create({ device_id, command, parameters, status: 'sent' });

    res.status(200).json({ success: true, message: 'Command sent successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to communicate with MQTT broker' });
  }
};
