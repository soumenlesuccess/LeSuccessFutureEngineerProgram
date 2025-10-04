const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads:
const upload = multer({
  dest: 'storage/uploads/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
    } else {
      cb(null, true);
    }
  }
}).single('profilePicture');

exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Optional: Validate certain fields before update here

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await user.update(updates);

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.uploadProfilePicture = (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      console.error('Upload error:', err);
      return res.status(400).json({ error: err.message });
    }
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      // Move/rename uploaded file to final destination and construct accessible URL
      const tmpPath = req.file.path;
      const ext = path.extname(req.file.originalname);
      const targetPath = path.join('storage/uploads', `${user.id}${ext}`);

      fs.renameSync(tmpPath, targetPath);

      // Assuming your server serves static files on /uploads
      const profilePictureUrl = `/uploads/${user.id}${ext}`;

      await user.update({ profilePicture: profilePictureUrl });

      res.json({ profilePicture: profilePictureUrl });
    } catch (error) {
      console.error('Profile picture upload error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });
};
