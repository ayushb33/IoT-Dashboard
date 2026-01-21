
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
    // Controller uses 'user.id' and 'password'
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    username: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('admin', 'user'), defaultValue: 'user' }
}, {
    tableName: 'users',
    timestamps: true
});


// Password hashing before save
User.beforeCreate(async (user) => {
    if (user.password) {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(user.password, salt);
        user.setDataValue('password', hash); // Best practice for persistence
    }
});
// CRITICAL: Attach to prototype for instance access
User.prototype.validatePassword = async function(password) {
    // Check if both exist before comparing
    if (!password || !this.password) return false;
    return await bcrypt.compare(password, this.password);
};
module.exports = User;
