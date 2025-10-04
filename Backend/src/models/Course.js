const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(1024),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  duration: {
    type: DataTypes.STRING(64),
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING(32),
    allowNull: false,
    defaultValue: 'not-started',
  },
  progress: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  tags: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  thumbnail: {
    type: DataTypes.STRING(512),
    allowNull: true,
  },
  prerequisites: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  lessons: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  syllabus: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  price: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  classroomUrl: {
    type: DataTypes.STRING(1024),
    allowNull: true,
  },
  liveClassUrl: {
    type: DataTypes.STRING(1024),
    allowNull: true,
  },
  assessmentUrl: {
    type: DataTypes.STRING(1024),
    allowNull: true,
  },
  phase: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
});

module.exports = Course;
