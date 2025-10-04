const express = require('express');
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const { authenticate } = require('../utils/authMiddleware');
const Certificate = require('../models/Certificate');
const User = require('../models/User');
const Course = require('../models/Course');
const { sendCertificateEmail } = require('../utils/mailer');

const router = express.Router();

// Ensure storage directory exists
const storageDir = path.join(process.cwd(), 'storage', 'certificates');
fs.mkdirSync(storageDir, { recursive: true });

// Generate styled PDF certificate


function generateStyledCertificate({
  name,
  courseName,
  dateString,
  certificateId = 'N/A',
  instructorName = 'UMA DEVI',
  instructorDesignation = 'CHIEF EXECUTIVE OFFICER',
  filePath,
}) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 0 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      const pageWidth = doc.page.width;   // ~595
      const pageHeight = doc.page.height; // ~842

      // Certificate rectangle: centered
      const certWidth = 530;
      const certHeight = 320;
      const certX = (pageWidth - certWidth) / 2;
      const certY = (pageHeight - certHeight) / 2;

      // Background gradient rectangle
      const gradient = doc.linearGradient(certX, certY, certX + certWidth, certY + certHeight);
      gradient.stop(0, '#E94C4C');
      gradient.stop(1, '#F87171');
      doc.roundedRect(certX, certY, certWidth, certHeight, 15).fill(gradient);

      // White content panel inside
      const pad = 16;
      const panelX = certX + pad;
      const panelY = certY + pad;
      const panelWidth = certWidth - 2 * pad;
      const panelHeight = certHeight - 2 * pad;
      doc.roundedRect(panelX, panelY, panelWidth, panelHeight, 8).fill('#fff');

      // Paths to your PNG images - adjust accordingly
      const assetsDir = path.join(process.cwd(), 'assets');
      const logoPath = path.join(assetsDir, 'logo.png');
      const sealPath = path.join(assetsDir, 'seal.jpg');
      const signaturePath = path.join(assetsDir, 'signature.png');

      // Draw company logo top-right inside panel
      const logoWidth = 50;
      const logoHeight = 50;
      doc.image(logoPath, panelX + panelWidth - logoWidth - 12, panelY + 10, { width: logoWidth, height: logoHeight });

      // Draw seal bottom-left inside panel
      const sealWidth = 80;
      const sealHeight = 80;
      doc.image(sealPath, panelX + 12, panelY + panelHeight - sealHeight - 12, { width: sealWidth, height: sealHeight });

      // Draw signature bottom-right inside panel
      const sigWidth = 160;
      const sigHeight = 60;
      doc.image(signaturePath, panelX + panelWidth - sigWidth - 12, panelY + panelHeight - sigHeight - 12, {
        width: sigWidth,
        height: sigHeight,
      });

      // Text content placed relative inside panel
      let y = panelY + 30;

      // Certificate Title
      doc.font('Helvetica-Bold').fontSize(22).fillColor('#7F1D1D').text('Certificate of Completion', panelX, y, { width: panelWidth, align: 'center' });
      y += 35;

      // Subtitle text
      doc.font('Helvetica-Oblique').fontSize(12).fillColor('#555').text('This certificate acknowledges that', panelX, y, { width: panelWidth, align: 'center' });
      y += 20;

      // Student name with underline
      doc.font('Helvetica-Bold').fontSize(18).fillColor('#7F1D1D').text(name, panelX, y, { width: panelWidth, align: 'center' });
      const nameWidth = doc.widthOfString(name, { font: 'Helvetica-Bold', size: 18 });
      const nameX = panelX + (panelWidth - nameWidth) / 2;
      doc.moveTo(nameX, y + 20).lineTo(nameX + nameWidth, y + 20).lineWidth(2).strokeColor('#E94C4C').stroke();
      y += 30;

      // Completion phrase
      doc.font('Helvetica-Oblique').fontSize(12).fillColor('#555').text('has successfully completed', panelX, y, { width: panelWidth, align: 'center' });
      y += 20;

      // Course title (wrapped)
      doc.font('Helvetica-Bold').fontSize(16).fillColor('#7F1D1D').text(courseName, panelX + 10, y, { width: panelWidth - 20, align: 'center' });
      y += 30;

      // Course description (wrapped)
      const courseDesc = `This online course was completed through our learning platform with dedication and commitment. The student has demonstrated mastery of the course content and successfully met all requirements for completion. This certificate represents the achievement of valuable skills and knowledge in the subject matter.`;
      doc.font('Helvetica').fontSize(10).fillColor('#555').text(courseDesc, panelX + 12, y, { width: panelWidth - 24, align: 'center' });
      y += 50;

      // Certificate details row (Issue Date and ID)
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#AA4444');
      doc.text('Issue Date', panelX + 20, y, { width: 120, align: 'center' });
      doc.text('Certificate ID', panelX + panelWidth - 140, y, { width: 120, align: 'center' });

      doc.font('Helvetica').fontSize(10).fillColor('#7F1D1D');
      doc.text(dateString, panelX + 20, y + 14, { width: 120, align: 'center' });
      doc.text(certificateId, panelX + panelWidth - 140, y + 14, { width: 120, align: 'center' });

      doc.end();

      stream.on('finish', () => resolve(filePath));
      stream.on('error', reject);

    } catch (err) {
      reject(err);
    }
  });
}



// POST /api/certificates/generate
router.post('/generate', authenticate, async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.userId;

    const user = await User.findByPk(userId);
    const course = await Course.findByPk(courseId);
    if (!user || !course) {
      return res.status(404).json({ success: false, message: 'User or Course not found' });
    }

    // Prevent duplicate certificate per user/course
    const existing = await Certificate.findOne({ where: { userId, courseId } });
    if (existing) {
      return res.json({ success: true, data: existing });
    }

    const dateString = new Date().toLocaleDateString();
    const fileName = `certificate_user${userId}_course${courseId}_${Date.now()}.pdf`;
    const filePath = path.join(storageDir, fileName);
    const publicUrl = `/certificates/${fileName}`;

    await generateStyledCertificate({
      name: user.name || user.email,
      courseName: course.title,
      dateString,
      certificateId: publicUrl,
      instructorName: 'UMA DEVI',
      instructorDesignation: 'CHIEF EXECUTIVE OFFICER',
      filePath,
    });

    const cert = await Certificate.create({
      userId,
      courseId,
      filePath,
      fileUrl: publicUrl,
    });

    try {
      await sendCertificateEmail({
        to: user.email,
        name: user.name || user.email,
        courseName: course.title,
        filePath,
      });
    } catch (e) {
      console.error('Certificate email failed:', e);
    }

    res.json({ success: true, data: cert });
  } catch (error) {
    console.error('Generate certificate error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate certificate' });
  }
});

// GET /api/certificates/my
router.get('/my', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const certs = await Certificate.findAll({
      where: { userId },
      order: [['id', 'DESC']],
    });
    res.json({ success: true, data: certs });
  } catch (error) {
    console.error('List certificates error:', error);
    res.status(500).json({ success: false, message: 'Failed to list certificates' });
  }
});

module.exports = router;
