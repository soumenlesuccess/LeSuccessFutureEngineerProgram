const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Certificate = sequelize.define('Certificate', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  courseId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  // Optional link to a specific lesson (subcourse)
  lessonId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  filePath: {
    type: DataTypes.STRING(2048),
    allowNull: false,
  },
  fileUrl: {
    type: DataTypes.STRING(2048),
    allowNull: false,
  },
}, {
  indexes: [
    { fields: ['userId'] },
    { fields: ['courseId'] },
    { fields: ['lessonId'] },
  ]
});

module.exports = Certificate;
