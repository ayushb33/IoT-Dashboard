const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Command = sequelize.define('Command', {
    command_id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    device_id: { type: DataTypes.STRING, allowNull: false },
    command: { type: DataTypes.STRING, allowNull: false },
    parameters: { type: DataTypes.JSONB },
    status: { type: DataTypes.STRING, defaultValue: 'pending' },
    sent_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
    tableName: 'commands',
    timestamps: true
});

module.exports = Command;
