const User = require('../models/User');
const { generateToken, hashPassword, comparePassword } = require('../utils/auth');
const { sendOtpEmail } = require('../utils/emailSender');

// Generate a 6-digit OTP
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

exports.sendOtp = async (req, res) => {
  try {
    const { name, email, isFirstYear, department, yearOfPassing } = req.body;

    if (!name || !email || typeof isFirstYear === 'undefined' || !department || !yearOfPassing) {
      return res.status(400).json({ error: 'Name, email, first year status, department, and yearOfPassing are required' });
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const [user, created] = await User.findOrCreate({
      where: { email },
      defaults: {
        name,
        isFirstYear,
        department,
        yearOfPassing,
        otp,
        otpExpiresAt: expiresAt,
        isOtpVerified: false
      }
    });

    if (!created) {
      await user.update({
        otp,
        otpExpiresAt: expiresAt,
        isOtpVerified: false,
        name,
        isFirstYear,
        department,
        yearOfPassing
      });
    }

    await sendOtpEmail(email, otp);

    res.json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({ error: 'Server error sending OTP' });
  }
};


exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || user.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }
    if (user.otpExpiresAt && new Date(user.otpExpiresAt) < new Date()) {
      return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }
    await user.update({ isOtpVerified: true, otp: null, otpExpiresAt: null });
    res.json({ message: 'OTP verified' });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ error: 'Server error verifying OTP' });
  }
};

exports.registerUser = async (req, res) => {
  try {
    const { email, password, department, yearOfPassing } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !user.isOtpVerified) {
      return res.status(400).json({ error: 'OTP not verified or user not found' });
    }
    const passwordHash = await hashPassword(password);

    await user.update({
      passwordHash,
      department,          // Save department field
      yearOfPassing        // Save yearOfPassing field
    });

    const token = generateToken(user);
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    });
    res.json({ message: 'Registration successful', token });
  } catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({ error: 'Server error' });
  }
};


exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

  if (!user.passwordHash) {
    return res.status(400).json({ error: 'Password not set. Complete registration with OTP first.' });
  }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = generateToken(user);
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    });
    res.json({ message: 'Login successful', token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.logoutUser = async (req, res) => {
  // Aggressively clear the cookie across the app
  res.cookie('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
    expires: new Date(0),
  });
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });
  res.json({ message: 'Logged out successfully' });
};

// Forgot/Reset Password flow
// 1) Send reset OTP
exports.sendResetOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(200).json({ message: 'If the email exists, a code has been sent' });
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.update({ otp, otpExpiresAt: expiresAt, isOtpVerified: false });
    try {
      await sendOtpEmail(email, otp);
    } catch (e) {
      // Already handled inside mailer, keep flow resilient
    }
    res.json({ message: 'Reset code sent to your email' });
  } catch (error) {
    console.error('Error sending reset OTP:', error);
    res.status(500).json({ error: 'Server error sending reset code' });
  }
};

// 2) Verify reset OTP and set new password
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: 'Email, OTP and new password are required' });
    }
    const user = await User.findOne({ where: { email } });
    if (!user || user.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });
    if (user.otpExpiresAt && new Date(user.otpExpiresAt) < new Date()) {
      return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }
    const passwordHash = await hashPassword(newPassword);
    await user.update({ passwordHash, otp: null, otpExpiresAt: null, isOtpVerified: true });
    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: 'Server error resetting password' });
  }
};
