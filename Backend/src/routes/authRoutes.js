const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateUser } = require('../middlewares/authMiddleware');

// Auth routes
router.post('/send-otp', authController.sendOtp);
router.post('/verify-otp', authController.verifyOtp);
router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);
router.post('/logout', authController.logoutUser);
// Forgot/Reset Password
router.post('/send-reset-otp', authController.sendResetOtp);
router.post('/reset-password', authController.resetPassword);

router.get('/verify', authenticateUser, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

module.exports = router;
