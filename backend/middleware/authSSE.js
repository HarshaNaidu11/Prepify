/**
 * Auth middleware for SSE - EventSource doesn't support custom headers,
 * so we accept token via ?token=xxx query parameter
 */
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const protectSSE = async (req, res, next) => {
  let token = req.query.token;

  if (!token && req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, code: 'NO_TOKEN', message: 'Token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        code: 'DB_UNAVAILABLE',
        message: 'Database temporarily unavailable.'
      });
    }

    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ success: false, code: 'USER_NOT_FOUND', message: 'User not found' });
    }
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        code: 'TOKEN_INVALID',
        message: 'Invalid or expired token'
      });
    }
    console.error('protectSSE error:', error);
    return res.status(503).json({
      success: false,
      code: 'AUTH_LOOKUP_FAILED',
      message: 'Service temporarily unavailable.'
    });
  }
};

module.exports = protectSSE;
