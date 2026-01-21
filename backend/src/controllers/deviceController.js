const { Device, Telemetry, Command } = require('../models');
const { Op } = require('sequelize');

exports.getDevices = async (req, res) => {
  try {
    const page = req.query.page || 1;
    const limit = req.query.limit || 20;
    const offset = (page - 1) * limit;

    const { rows: devices, count: total } = await Device.findAndCountAll({
      limit,
      offset
    });

    res.json({
      success: true,
      data: {
        devices,
        pagination: { total, page, limit, pages: Math.ceil(total / limit) }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDeviceById = async (req, res) => {
  try {
    const device = await Device.findByPk(req.params.id);
    if (!device) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }
    res.json({ success: true, data: device });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createDevice = async (req, res) => {
  try {
    const device = await Device.create(req.body);
    res.status(201).json({ success: true, data: device });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateDevice = async (req, res) => {
  try {
    const device = await Device.findByPk(req.params.id);
    if (!device) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }
    await device.update(req.body);
    res.json({ success: true, data: device });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteDevice = async (req, res) => {
  try {
    const device = await Device.findByPk(req.params.id);
    if (!device) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }
    await device.destroy();
    res.json({ success: true, message: 'Device deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDeviceStats = async (req, res) => {
  try {
    const { id } = req.params;
    const hours = req.query.hours || 24;

    const telemetry = await Telemetry.findAll({
      where: {
        device_id: id,
        timestamp: { [Op.gte]: new Date(Date.now() - hours * 3600000) }
      }
    });

    if (!telemetry.length) {
      return res.json({ success: true, data: { avg: 0, min: 0, max: 0, count: 0 } });
    }

    const values = telemetry.map(t => t.value);
    const stats = {
      avg: (values.reduce((a, b) => a + b) / values.length).toFixed(2),
      min: Math.min(...values),
      max: Math.max(...values),
      count: values.length
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
