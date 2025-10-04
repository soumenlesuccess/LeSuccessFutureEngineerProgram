const express = require('express');
const { authenticate } = require('../utils/authMiddleware');
const Progress = require('../models/Progress');

const router = express.Router();

// Upsert progress for a video
router.post('/upsert', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { courseId, videoId, watchedDuration, completed } = req.body;
    if (!courseId || !videoId) return res.status(400).json({ success: false, message: 'courseId and videoId required' });
    const values = {
      userId,
      courseId,
      videoId,
      watchedDuration: Math.max(0, Math.floor(watchedDuration || 0)),
      completed: !!completed,
    };
    const [row, created] = await Progress.findOrCreate({
      where: { userId, courseId, videoId },
      defaults: values,
    });
    if (!created) {
      row.watchedDuration = Math.max(row.watchedDuration, values.watchedDuration);
      row.completed = row.completed || values.completed;
      await row.save();
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Progress upsert error:', error);
    res.status(500).json({ success: false, message: 'Failed to save progress' });
  }
});

// Explicitly mark a video as completed
router.post('/complete', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { courseId, videoId } = req.body;
    if (!courseId || !videoId) return res.status(400).json({ success: false, message: 'courseId and videoId required' });

    const [row, created] = await Progress.findOrCreate({
      where: { userId, courseId, videoId },
      defaults: { userId, courseId, videoId, watchedDuration: 0, completed: true },
    });
    if (!created) {
      row.completed = true;
      await row.save();
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Progress complete error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark complete' });
  }
});

// Get progress for a course
router.get('/course/:courseId', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const courseId = Number(req.params.courseId);
    const rows = await Progress.findAll({ where: { userId, courseId } });
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Progress fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch progress' });
  }
});

module.exports = router;


