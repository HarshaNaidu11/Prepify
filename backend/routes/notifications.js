const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const protectSSE = require('../middleware/authSSE');
const Notification = require('../models/Notification');
const { createNotification, addSSEConnection, removeSSEConnection } = require('../utils/notifications');

// Get all notifications for the user
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;
    const filter = { userId: req.user.id };
    if (unreadOnly === 'true') filter.read = false;

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit) * 1)
      .skip((parseInt(page) - 1) * limit)
      .lean();

    const unreadCount = await Notification.countDocuments({ userId: req.user.id, read: false });

    res.json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get unread count only (lightweight)
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Notification.countDocuments({ userId: req.user.id, read: false });
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create a new notification (internal use or from frontend)
router.post('/', protect, async (req, res) => {
  try {
    const { type, title, message, data, link } = req.body;

    const notification = await createNotification({
      userId: req.user.id,
      type: type || 'general',
      title: title || 'Notification',
      message: message || '',
      data: data || {},
      link
    });

    res.status(201).json({
      success: true,
      notification
    });
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Mark notification as read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      notification
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Mark all as read
router.put('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Send email notification (requires email service config - logs for now)
router.post('/email', protect, async (req, res) => {
  try {
    const { to, subject, template, data } = req.body;
    // In production: use SendGrid, Nodemailer, etc.
    if (process.env.NODE_ENV === 'development') {
      console.log('Email notification:', { to, subject, template, data });
    }
    res.json({
      success: true,
      message: 'Email queued successfully'
    });
  } catch (error) {
    console.error('Send email notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Server-sent events for real-time notifications (supports ?token= for EventSource)
router.get('/stream', (req, res, next) => {
  if (req.query.token) return protectSSE(req, res, next);
  return protect(req, res, next);
}, async (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no'
  });

  const userId = req.user.id.toString();
  addSSEConnection(userId, res);

  res.write(`data: ${JSON.stringify({
    type: 'connection',
    message: 'Connected to notification stream'
  })}\n\n`);

  const heartbeat = setInterval(() => {
    if (!res.writableEnded) {
      res.write(': heartbeat\n\n');
    } else {
      clearInterval(heartbeat);
    }
  }, 30000);

  req.on('close', () => {
    clearInterval(heartbeat);
    removeSSEConnection(userId, res);
  });
});

module.exports = router;
