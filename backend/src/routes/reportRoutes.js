const express = require('express');
const router = express.Router();
const { Telemetry, Command, Device, StatusHistory } = require('../models');
const { Op } = require('sequelize');

router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Reports route is working!' });
});

router.get('/generate', async (req, res) => {
  try {
    const { device_id, start_date, end_date, type = 'telemetry' } = req.query;
    console.log('📊 Report request:', { device_id, start_date, end_date, type });

    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }

    const startDateTime = new Date(start_date + 'T00:00:00');
    const endDateTime = new Date(end_date + 'T23:59:59');

    let whereClause = {};
    let records = [];

    if (type === 'telemetry') {
      whereClause = {
        timestamp: {
          [Op.between]: [startDateTime, endDateTime]
        }
      };
      
      if (device_id) {
        whereClause.device_id = device_id;
      }

      records = await Telemetry.findAll({
        where: whereClause,
        order: [['timestamp', 'DESC']],
        limit: 1000
      });
    } else if (type === 'commands') {
      whereClause = {
        createdAt: {
          [Op.between]: [startDateTime, endDateTime]
        }
      };
      
      if (device_id) {
        whereClause.device_id = device_id;
      }

      records = await Command.findAll({
        where: whereClause,
        order: [['createdAt', 'DESC']],
        limit: 1000
      });
    } else if (type === 'status') {
      whereClause = {
        changed_at: {
          [Op.between]: [startDateTime, endDateTime]
        }
      };
      
      if (device_id) {
        whereClause.device_id = device_id;
      }

      const statusRecords = await StatusHistory.findAll({
        where: whereClause,
        order: [['changed_at', 'DESC']],
        limit: 1000
      });

      // Format for frontend
      records = statusRecords.map(r => ({
        device_id: r.device_id,
        status: r.new_status,
        old_status: r.old_status,
        timestamp: r.changed_at,
        createdAt: r.changed_at,
        data: `${r.old_status || 'unknown'} → ${r.new_status}`
      }));
    }

    console.log(`✅ Found ${records.length} records`);

    res.json({
      success: true,
      data: {
        records,
        summary: {
          total_records: records.length,
          type: type,
          device_id: device_id || 'All Devices',
          start_date,
          end_date
        }
      }
    });
  } catch (error) {
    console.error('❌ Report error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/export', async (req, res) => {
  try {
    const { device_id, start_date, end_date, type = 'telemetry' } = req.query;
    console.log('📥 CSV export:', { device_id, start_date, end_date, type });

    const startDateTime = new Date(start_date + 'T00:00:00');
    const endDateTime = new Date(end_date + 'T23:59:59');

    let whereClause = {};
    let records = [];
    let csvContent = '';

    if (type === 'telemetry') {
      whereClause = {
        timestamp: {
          [Op.between]: [startDateTime, endDateTime]
        }
      };
      
      if (device_id) {
        whereClause.device_id = device_id;
      }

      records = await Telemetry.findAll({
        where: whereClause,
        order: [['timestamp', 'DESC']],
        raw: true
      });

      if (records.length === 0) {
        csvContent = 'No data found\n';
      } else {
        csvContent = 'Device ID,Timestamp,Temperature,Humidity,Battery,Motion\n';
        records.forEach(r => {
          const m = r.metrics || {};
          csvContent += `${r.device_id},${r.timestamp},${m.temperature||''},${m.humidity||''},${m.battery_level||''},${m.motion_detected||''}\n`;
        });
      }
    } else if (type === 'commands') {
      whereClause = {
        createdAt: {
          [Op.between]: [startDateTime, endDateTime]
        }
      };
      
      if (device_id) {
        whereClause.device_id = device_id;
      }

      records = await Command.findAll({
        where: whereClause,
        order: [['createdAt', 'DESC']],
        raw: true
      });

      if (records.length === 0) {
        csvContent = 'No data found\n';
      } else {
        csvContent = 'Device ID,Command,Status,Created At\n';
        records.forEach(r => {
          csvContent += `${r.device_id},${r.command},${r.status},${r.createdAt}\n`;
        });
      }
    } else if (type === 'status') {
      whereClause = {
        changed_at: {
          [Op.between]: [startDateTime, endDateTime]
        }
      };
      
      if (device_id) {
        whereClause.device_id = device_id;
      }

      const statusRecords = await StatusHistory.findAll({
        where: whereClause,
        order: [['changed_at', 'DESC']],
        raw: true
      });

      if (statusRecords.length === 0) {
        csvContent = 'No data found\n';
      } else {
        csvContent = 'Device ID,Old Status,New Status,Changed At\n';
        statusRecords.forEach(r => {
          csvContent += `${r.device_id},${r.old_status || 'unknown'},${r.new_status},${r.changed_at}\n`;
        });
      }
    }

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', `attachment; filename="report_${type}_${Date.now()}.csv"`);
    res.send(csvContent);
  } catch (error) {
    console.error('❌ CSV error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
