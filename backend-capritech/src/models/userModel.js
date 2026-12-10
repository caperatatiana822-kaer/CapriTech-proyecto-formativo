const db = require('../config/conectionDB');
const { DataTypes } = require('sequelize');
const roll = require('./rollModel');

const User = db.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    salt: {
        type: DataTypes.STRING,
        max: 60,
        allowNull: false
    },
    password: {
        type: DataTypes.STRING,
        max: 200,
        min: 3,
        allowNull: false
    },
    documentId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    id_roll: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false
    },
    verifyEmail: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    active: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    resetPasswordToken: {
      type: DataTypes.STRING,
      allowNull: true
    },
    resetPasswordExpires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    
}, {
    tableName: 'users',
    timestamps: true
});
User.belongsTo(roll, { foreignKey: 'id_roll', as: 'rollData' });
roll.hasMany(User, { foreignKey: 'id_roll', as: 'users' });

module.exports = User;