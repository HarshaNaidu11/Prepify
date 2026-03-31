/**
 * Notification helper - creates notifications in DB and pushes to SSE clients
 */
const Notification = require('../models/Notification');

// Store active SSE connections: userId -> Set of response objects
const sseConnections = new Map();

function addSSEConnection(userId, res) {
  if (!sseConnections.has(userId)) {
    sseConnections.set(userId, new Set());
  }
  sseConnections.get(userId).add(res);
}

function removeSSEConnection(userId, res) {
  const conns = sseConnections.get(userId);
  if (conns) {
    conns.delete(res);
    if (conns.size === 0) sseConnections.delete(userId);
  }
}

function getSSEConnections() {
  return sseConnections;
}

/**
 * Create a notification and push to real-time clients
 * @param {Object} options - { userId, type, title, message, data?, link? }
 * @returns {Promise<Object>} Created notification
 */
async function createNotification({ userId, type, title, message, data = {}, link }) {
  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    data,
    link
  });

  // Push to connected SSE clients for this user (must match addSSEConnection key: req.user.id.toString())
  const uid =
    userId != null && typeof userId.toString === 'function'
      ? userId.toString()
      : String(userId);
  const conns = sseConnections.get(uid);
  if (conns) {
    const payload = JSON.stringify({
      type: 'notification',
      notification: {
        id: notification._id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        read: notification.read,
        data: notification.data,
        link: notification.link,
        createdAt: notification.createdAt
      }
    });
    conns.forEach((res) => {
      try {
        if (!res.writableEnded) {
          res.write(`data: ${payload}\n\n`);
        }
      } catch (err) {
        console.error('SSE push error:', err);
      }
    });
  }

  return notification;
}

module.exports = {
  createNotification,
  addSSEConnection,
  removeSSEConnection,
  getSSEConnections
};
