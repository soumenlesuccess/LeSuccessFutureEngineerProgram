const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Video = require('../models/Video');
const User = require('../models/User');
const { comparePassword } = require('../utils/auth');
const { adminAuthenticate, signAdminToken } = require('../utils/adminAuthMiddleware');

const router = express.Router();

// Admin login
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASS) {
    const token = signAdminToken(username);
    res.cookie('adminToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.json({ success: true });
  }
  return res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('adminToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });
  res.json({ success: true });
});

// Get admin info
router.get('/me', adminAuthenticate, (req, res) => {
  res.json({ success: true, admin: { username: req.admin.username, role: req.admin.role } });
});

// Admin login via platform user
router.post('/user-login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const ok = await comparePassword(password, user.passwordHash || '');
    if (!ok) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!(user.role === 'admin' || user.role === 'subadmin')) {
      return res.status(403).json({ success: false, message: 'Not authorized for admin portal' });
    }
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ role: user.role, username: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('adminToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.json({ success: true, role: user.role });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// Setup multer for disk storage
const uploadsDir = path.join(process.cwd(), 'storage', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});
const upload = multer({ storage });

// Serve uploaded files as static
router.use('/uploads', express.static(uploadsDir));

// Course CRUD
router.get('/courses', adminAuthenticate, async (req, res) => {
  const { q, phase, minPrice, maxPrice, tag } = req.query || {};
  const where = {};
  const { Op } = require('sequelize');
  if (q) where.title = { [Op.like]: `%${q}%` };
  if (phase) where.phase = Number(phase);
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price[Op.gte] = Number(minPrice);
    if (maxPrice) where.price[Op.lte] = Number(maxPrice);
  }
  if (tag) where.tags = { [Op.like]: `%${tag}%` };
  const courses = await Course.findAll({ where, order: [['id', 'DESC']] });
  res.json({ success: true, data: courses });
});

router.post('/courses', adminAuthenticate, async (req, res) => {
  try {
    const body = {
      title: req.body.title,
      description: req.body.description,
      duration: req.body.duration,
      thumbnail: req.body.thumbnail,
      lessons: req.body.lessons || [],
      syllabus: req.body.syllabus || [],
      phase: Number(req.body.phase) || 1,
      price: req.body.price != null ? Number(req.body.price) : 1,
      status: 'not-started',
      progress: 0,
      tags: req.body.tags || [],
      prerequisites: req.body.prerequisites || [],
      classroomUrl: req.body.classroomUrl || null,
      liveClassUrl: req.body.liveClassUrl || null,
      assessmentUrl: req.body.assessmentUrl || null,
    };
    const course = await Course.create(body);

    // Persist videos individually
    const lessons = Array.isArray(body.lessons) ? body.lessons : [];
    for (const lesson of lessons) {
      for (const v of (lesson.videos || [])) {
        await Video.create({
          courseId: course.id,
          lessonId: lesson.id || null,
          title: v.title || 'Video',
          mimeType: v.mimeType || 'video/mp4',
          sizeBytes: v.sizeBytes || 0,
          storagePath: v.url && v.url.startsWith('/uploads') ? v.url : (v.storagePath || ''),
          duration: v.duration || 0,
          thumbnailPath: v.thumbnail || null,
        });
      }
    }
    res.json({ success: true, data: course });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
});

router.put('/courses/:id', adminAuthenticate, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const course = await Course.findByPk(id);
    if (!course) return res.status(404).json({ success: false, message: 'Not found' });
    const updated = {
      ...req.body,
      phase: Number(req.body.phase) || course.phase,
      price: req.body.price != null ? Number(req.body.price) : course.price,
    };
    await course.update(updated);
    res.json({ success: true, data: course });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
});

router.delete('/courses/:id', adminAuthenticate, async (req, res) => {
  if (req.admin.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Only admin can delete' });
  }
  const id = Number(req.params.id);
  const course = await Course.findByPk(id);
  if (!course) return res.status(404).json({ success: false, message: 'Not found' });
  await course.destroy();
  res.json({ success: true });
});

// Upload endpoint - save file to disk and store path in DB
router.post('/upload', adminAuthenticate, upload.single('file'), async (req, res) => {
  try {
    const fileUrl = `/uploads/${req.file.filename}`;
    // Optional: save file metadata to Video table if courseId provided
    const { courseId, lessonId, title, duration, thumbnailPath } = req.body;
    let videoRecord = null;
    if (courseId) {
      videoRecord = await Video.create({
        courseId: Number(courseId),
        lessonId: lessonId ? Number(lessonId) : null,
        title: title || req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        storagePath: fileUrl,
        duration: duration ? Number(duration) : 0,
        thumbnailPath: thumbnailPath || null,
      });
    }
    res.json({ success: true, fileUrl, mimeType: req.file.mimetype, sizeBytes: req.file.size, videoId: videoRecord ? videoRecord.id : null });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Upload failed', error: e.message });
  }
});

// Enrollment APIs
router.get('/enrollments', adminAuthenticate, async (req, res) => {
  const rows = await Enrollment.findAll();
  res.json({ success: true, data: rows });
});

router.get('/enrollments/export', adminAuthenticate, async (req, res) => {
  try {
    const { Sequelize } = require('sequelize');
    const rows = await Enrollment.findAll({
      include: [
        { model: User, attributes: ['name','email','department','yearOfPassing'] },
        { model: Course, attributes: ['title','phase','price'] }
      ]
    });
    const header = ['enrollmentId','userName','userEmail','department','yearOfPassing','courseTitle','coursePhase','coursePrice','createdAt'];
    const csv = [header.join(',')]
      .concat(rows.map(r => [
        r.id,
        (r.User?.name||'').replaceAll(',',' '),
        r.User?.email||'',
        r.User?.department||'',
        r.User?.yearOfPassing||'',
        (r.Course?.title||'').replaceAll(',',' '),
        r.Course?.phase||'',
        r.Course?.price||'',
        new Date(r.createdAt).toISOString()
      ].join(',')))
      .join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="enrollments.csv"');
    res.send(csv);
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to export' });
  }
});

router.get('/courses/:id/enrollments', adminAuthenticate, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const rows = await Enrollment.findAll({ where: { courseId: id }, include: [{ model: User, attributes: ['name','email'] }] });
    res.json({ success: true, data: rows });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch enrollments' });
  }
});

// Sub-admin management
router.get('/subadmins', adminAuthenticate, async (req, res) => {
  if (req.admin.role !== 'admin') return res.status(403).json({ success: false, message: 'Only admin can view' });
  const rows = await User.findAll({ where: { role: 'subadmin' }, attributes: ['id','name','email','role','createdAt'] });
  res.json({ success: true, data: rows });
});

router.post('/subadmins', adminAuthenticate, async (req, res) => {
  if (req.admin.role !== 'admin') return res.status(403).json({ success: false, message: 'Only admin can create' });
  try {
    const { name, email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ success: false, message: 'Email already exists' });
    const { hashPassword } = require('../utils/auth');
    const passwordHash = await hashPassword(password);
    const row = await User.create({ name: name || email, email, passwordHash, role: 'subadmin' });
    res.json({ success: true, data: { id: row.id, name: row.name, email: row.email, role: row.role } });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
});

module.exports = router;
