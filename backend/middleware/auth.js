const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

/**
 * JWT auth middleware.
 * Important: transient DB issues must NOT return 401 (that makes the SPA wipe the token).
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
          success: false,
          code: 'DB_UNAVAILABLE',
          message: 'Database temporarily unavailable. Please try again in a moment.'
        });
      }

      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          code: 'USER_NOT_FOUND',
          message: 'User not found'
        });
      }

      return next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          code: 'TOKEN_INVALID',
          message:
            error.name === 'TokenExpiredError'
              ? 'Session expired, please login again'
              : 'Not authorized, token failed'
        });
      }
      console.error('Auth middleware error:', error);
      return res.status(503).json({
        success: false,
        code: 'AUTH_LOOKUP_FAILED',
        message: 'Service temporarily unavailable. Please try again.'
      });
    }
  }

  return res.status(401).json({
    success: false,
    code: 'NO_TOKEN',
    message: 'Not authorized, no token'
  });
};

module.exports = protect;
