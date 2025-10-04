const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: DataTypes.STRING,
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  passwordHash: DataTypes.STRING,
  otp: DataTypes.STRING,
  otpExpiresAt: DataTypes.DATE,
  isOtpVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  role: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'student',
  },
  isFirstYear: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  department: {
    type: DataTypes.STRING,
    allowNull: true
  },
  yearOfPassing: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

module.exports = User;
