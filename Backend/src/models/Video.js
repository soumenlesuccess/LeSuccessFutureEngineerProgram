const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Video = sequelize.define('Video', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  courseId: { type: DataTypes.INTEGER, allowNull: false },
  lessonId: { type: DataTypes.INTEGER, allowNull: true },
  title: { type: DataTypes.STRING(1024), allowNull: false },
  mimeType: { type: DataTypes.STRING(128), allowNull: false },
  sizeBytes: { type: DataTypes.BIGINT, allowNull: false },
  storagePath: { type: DataTypes.STRING(2048), allowNull: false },  // stores relative path e.g. /uploads/filename.mp4
  duration: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  thumbnailPath: { type: DataTypes.STRING(2048), allowNull: true },
});

module.exports = Video;
