const jwt = require('jsonwebtoken');

function adminAuthenticate(req, res, next) {
  const token = req.cookies.adminToken;
  if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded && (decoded.role === 'admin' || decoded.role === 'subadmin')) {
      req.admin = { username: decoded.username || decoded.email || 'admin', role: decoded.role };
      return next();
    }
    return res.status(401).json({ success: false, message: 'Invalid token' });
  } catch (e) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

function signAdminToken(username) {
  return jwt.sign({ role: 'admin', username }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

module.exports = { adminAuthenticate, signAdminToken };


