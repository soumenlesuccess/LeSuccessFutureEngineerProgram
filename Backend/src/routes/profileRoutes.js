const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { authenticateUser } = require('../middlewares/authMiddleware');

// Protect all routes with authentication
router.use(authenticateUser);

// Get user profile by ID
router.get('/:id', profileController.getUserProfile);

// Update user profile by ID
router.put('/:id', profileController.updateUserProfile);

// Upload profile picture by ID
router.post('/:id/upload-photo', profileController.uploadProfilePicture);

module.exports = router;
