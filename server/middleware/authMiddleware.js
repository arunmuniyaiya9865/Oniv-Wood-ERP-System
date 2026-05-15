const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sendAuthError = (res) => {
  return res.status(401).json({
    success: false,
    message: 'Token expired or invalid',
  });
};

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return sendAuthError(res);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return sendAuthError(res);
    }

    return next();
  } catch (error) {
    console.error('Auth middleware error:', error.message || error);
    return sendAuthError(res);
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
