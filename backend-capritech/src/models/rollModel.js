const db = require('../config/conectionDB');
const { DataTypes } = require('sequelize');

const roll = db.define('roll', {
  id_roll: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
  },
  description: {
    type: DataTypes.STRING,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: true
  },
  name_roll: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'roll',
  timestamps: true
});

module.exports = roll;