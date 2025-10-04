const express = require('express');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const Enrollment = require('../models/Enrollment');
const { authenticate } = require('../utils/authMiddleware');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { phase } = req.query;
    const where = {};
    if (phase) where.phase = Number(phase);
    const courses = await Course.findAll({ where, order: [['id', 'ASC']] });
    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch courses' });
  }
});

router.get('/with-status', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { phase } = req.query;
    const wherePhase = {};
    if (phase) wherePhase.phase = Number(phase);

    const allCourses = await Course.findAll({ where: wherePhase, order: [['phase', 'ASC'], ['id', 'ASC']] });
    const allCourseIds = allCourses.map(c => c.id);

    const progressRows = await Progress.findAll({ where: { userId, courseId: allCourseIds } });
    const enrollments = await Enrollment.findAll({ where: { userId } });

    const enrolledCourses = new Set(enrollments.map(e => e.courseId));

    const courseIdToCompleted = new Map();
    const courseIdToProgressPct = new Map();

    for (const course of allCourses) {
      const allVideos = (course.lessons || []).flatMap(l => l.videos || []);
      const rows = progressRows.filter(r => r.courseId === course.id);

      const videoIdToCompleted = new Map(rows.map(r => [r.videoId, r.completed]));
      const totalVideos = allVideos.length;
      const completedVideos = allVideos.filter(v => videoIdToCompleted.get(v.id)).length;
      const progressPct = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;
      courseIdToCompleted.set(course.id, totalVideos > 0 && completedVideos === totalVideos);
      courseIdToProgressPct.set(course.id, progressPct);
    }

    const orderedCourses = [...allCourses].sort((a, b) => (a.phase - b.phase) || (a.id - b.id));
    const courseIdToUnlocked = new Map();

    for (let i = 0; i < orderedCourses.length; i++) {
      const c = orderedCourses[i];
      const prereqIds = Array.isArray(c.prerequisites) ? c.prerequisites.map(Number).filter(Boolean) : [];
      let unlocked = false;
      if (prereqIds.length > 0) {
        unlocked = prereqIds.every(pid => courseIdToCompleted.get(pid));
      } else if (i === 0) {
        unlocked = true;
      } else {
        const prev = orderedCourses[i - 1];
        unlocked = !!courseIdToCompleted.get(prev.id);
      }
      courseIdToUnlocked.set(c.id, unlocked);
    }

    const data = allCourses.map(course => {
      const totalVideos = (course.lessons || []).flatMap(l => l.videos || []).length;
      const completed = courseIdToCompleted.get(course.id) || false;
      const hasAnyProgress = (courseIdToProgressPct.get(course.id) || 0) > 0;
      const status = totalVideos > 0
        ? completed
          ? 'completed'
          : hasAnyProgress
            ? 'in-progress'
            : 'not-started'
        : 'not-started';

      const json = course.toJSON();
      let previousLessonCompleted = true;
      json.lessons = (json.lessons || []).map(lesson => {
        const videos = (lesson.videos || []);
        const rows = progressRows.filter(r => r.courseId === course.id);
        const videoCompleted = new Map(rows.map(r => [r.videoId, r.completed]));
        const allVideosCompleted = videos.length > 0 && videos.every(v => videoCompleted.get(v.id));
        const lessonUnlocked = previousLessonCompleted;
        const lessonEnrolled = enrolledCourses.has(course.id); // adjust if needed

        const output = {
          ...lesson,
          unlocked: lessonUnlocked,
          enrolled: lessonEnrolled,
          completed: allVideosCompleted,
        };
        previousLessonCompleted = allVideosCompleted;
        return output;
      });

      return {
        ...json,
        status,
        progress: courseIdToProgressPct.get(course.id) || 0,
        unlocked: courseIdToUnlocked.get(course.id) || false,
        enrolled: enrolledCourses.has(course.id),
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching courses with status:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch courses with status' });
  }
});

router.get('/:id/with-progress', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ success: false, message: 'Invalid course id' });

    const course = await Course.findByPk(id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const lessonEnrollments = await Enrollment.findAll({ where: { userId, courseId: id } });
    const enrolledLessonIds = new Set(
      lessonEnrollments
        .map(e => e.lessonId)
        .filter(v => v != null)
        .map(Number)
    );
    const hasCourseLevelEnrollment = lessonEnrollments.some(e => e.lessonId == null);

    const progressRows = await Progress.findAll({ where: { userId, courseId: id } });
    const videoIdToProgress = new Map(progressRows.map(r => [r.videoId, { completed: r.completed, watchedDuration: r.watchedDuration }]));

    const json = course.toJSON();
    let previousLessonCompleted = true;

    for (const lesson of json.lessons || []) {
      const lessonEnrolled = hasCourseLevelEnrollment || enrolledLessonIds.has(Number(lesson.id));
      let prevVideoCompleted = true;
      for (const video of lesson.videos || []) {
        const prog = videoIdToProgress.get(Number(video.id)) || { completed: false, watchedDuration: 0 };
        video.completed = !!prog.completed;
        video.watchedDuration = prog.watchedDuration;
        video.unlocked = lessonEnrolled && previousLessonCompleted && prevVideoCompleted;
        prevVideoCompleted = video.completed;
      }
      previousLessonCompleted = (lesson.videos || []).every(v => v.completed);
      lesson.completed = previousLessonCompleted;
      lesson.unlocked = lessonEnrolled && (json.lessons[0]?.id === lesson.id ? true : true);
      lesson.enrolled = lessonEnrolled;
    }

    res.json({ success: true, data: json });
  } catch (error) {
    console.error('Error fetching course with progress:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch course with progress' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ success: false, message: 'Invalid course id' });

    const course = await Course.findByPk(id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    res.json({ success: true, data: course });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch course' });
  }
});

router.get('/:courseId/lessons/:lessonId', async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const lessonId = Number(req.params.lessonId);
    const course = await Course.findByPk(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    const lessons = Array.isArray(course.lessons) ? course.lessons : [];
    const lesson = lessons.find(l => Number(l.id) === lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    res.json({ success: true, data: { course: { id: course.id, title: course.title, thumbnail: course.thumbnail }, lesson } });
  } catch (error) {
    console.error('Error fetching lesson:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch lesson' });
  }
});

router.get('/:courseId/lessons/:lessonId/with-progress', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const courseId = Number(req.params.courseId);
    const lessonId = Number(req.params.lessonId);
    const course = await Course.findByPk(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    const lessons = Array.isArray(course.lessons) ? course.lessons : [];
    const lessonIndex = lessons.findIndex(l => Number(l.id) === lessonId);
    if (lessonIndex === -1) return res.status(404).json({ success: false, message: 'Lesson not found' });

    const enrollments = await Enrollment.findAll({ where: { userId, courseId } });
    const hasCourseLevel = enrollments.some(e => e.lessonId == null);
    const hasLessonLevel = enrollments.some(e => Number(e.lessonId) === lessonId);
    if (!hasCourseLevel && !hasLessonLevel) {
      return res.status(403).json({ success: false, message: 'Not enrolled for this subcourse' });
    }

    const progressRows = await Progress.findAll({ where: { userId, courseId } });
    const videoIdToProgress = new Map(progressRows.map(r => [r.videoId, { completed: r.completed, watchedDuration: r.watchedDuration }]));

    let previousLessonCompleted = true;
    if (lessonIndex > 0) {
      const prior = lessons[lessonIndex - 1];
      const priorVideos = (prior.videos || []).map(v => Number(v.id));
      const done = priorVideos.every(id => (videoIdToProgress.get(id) || {}).completed);
      previousLessonCompleted = done;
    }

    const jsonLesson = JSON.parse(JSON.stringify(lessons[lessonIndex]));
    let prevVideoCompleted = true;
    for (const video of jsonLesson.videos || []) {
      const prog = videoIdToProgress.get(Number(video.id)) || { completed: false, watchedDuration: 0 };
      video.completed = !!prog.completed;
      video.watchedDuration = prog.watchedDuration;
      video.unlocked = previousLessonCompleted && prevVideoCompleted;
      prevVideoCompleted = video.completed;
    }
    jsonLesson.completed = (jsonLesson.videos || []).every(v => v.completed);
    jsonLesson.unlocked = hasCourseLevel || hasLessonLevel;
    jsonLesson.enrolled = hasCourseLevel || hasLessonLevel;

    res.json({ success: true, data: { course: { id: course.id, title: course.title, thumbnail: course.thumbnail }, lesson: jsonLesson } });
  } catch (error) {
    console.error('Error fetching lesson with progress:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch lesson with progress' });
  }
});

module.exports = router;
