const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Telemetry = sequelize.define('Telemetry', {
    id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
    device_id: { type: DataTypes.STRING, allowNull: false },
    metric_type: { type: DataTypes.STRING, allowNull: false },
    value: { type: DataTypes.FLOAT, allowNull: false },
    timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
    tableName: 'telemetries',
    timestamps: true
});


module.exports = Telemetry;
