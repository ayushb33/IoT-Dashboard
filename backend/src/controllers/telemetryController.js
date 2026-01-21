const { Telemetry } = require('../models');
const { Op } = require('sequelize');

// Ensure this is named EXACTLY 'getDeviceTelemetry'
exports.getDeviceTelemetry = async (req, res) => {
    try {
        const { device_id } = req.params;
        const hours = parseInt(req.query.hours) || 24;
        const data = await Telemetry.findAll({
            where: {
                device_id,
                timestamp: { [Op.gte]: new Date(Date.now() - hours * 3600000) }
            },
            order: [['timestamp', 'ASC']]
        });
        res.json({ success: true, data });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
};
