const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Device = sequelize.define('Device', {
    device_id: { type: DataTypes.STRING, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    type: { type: DataTypes.STRING },
    location: { type: DataTypes.STRING },
    status: { type: DataTypes.ENUM('online', 'offline'), defaultValue: 'offline' },
    battery_level: { type: DataTypes.FLOAT, defaultValue: 100 },
    last_seen: { type: DataTypes.DATE }
}, {
    tableName: 'devices',  
    timestamps: true
});

module.exports = Device;
