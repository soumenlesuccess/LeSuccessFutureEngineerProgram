const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function authenticateUser(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch full user data from DB using Sequelize's findByPk
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    // Reject tokens for users who haven't completed registration
    // Ensures no redirect/verify success until password is set and OTP verified
    if (!user.passwordHash || user.isOtpVerified === false) {
      return res.status(401).json({ success: false, message: 'Incomplete registration' });
    }

    req.user = user; // set full user object on req
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

module.exports = { authenticateUser };
