const sequelize = require('../config/database');
const User = require('./User');
const Device = require('./Device');
const Telemetry = require('./Telemetry');
const Command = require('./Command');
const StatusHistory = require('./StatusHistory');


// Define Relationships AFTER all models are imported
Device.hasMany(Telemetry, { foreignKey: 'device_id', sourceKey: 'device_id' });
Telemetry.belongsTo(Device, { foreignKey: 'device_id', targetKey: 'device_id' });

Device.hasMany(Command, { foreignKey: 'device_id', sourceKey: 'device_id' });
Command.belongsTo(Device, { foreignKey: 'device_id', targetKey: 'device_id' });

Device.hasMany(StatusHistory, { foreignKey: 'device_id', sourceKey: 'device_id' });
StatusHistory.belongsTo(Device, { foreignKey: 'device_id', targetKey: 'device_id' });


module.exports = {
    sequelize,
    User,
    Device,
    Telemetry,
    Command,
    StatusHistory
};
