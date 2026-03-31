const express = require('express');
const Goal = require('../models/Goal');
const User = require('../models/User');
const protect = require('../middleware/auth');
const { createNotification } = require('../utils/notifications');
const emailService = require('../services/emailService');
const {
  getEffectiveDueAt,
  buildPersonalizedDeadlineReminderMessage
} = require('../utils/goalReminderMessage');

const router = express.Router();

const normalizeNotifications = (notifications = {}) => {
  const normalized = { ...notifications };

  if (typeof normalized.email === 'string') {
    const lowered = normalized.email.toLowerCase();
    normalized.email = lowered === 'true' || lowered === '1' || lowered.includes('@');
  } else if (normalized.email === undefined) {
    normalized.email = true;
  } else {
    normalized.email = Boolean(normalized.email);
  }

  if (normalized.inApp === undefined) {
    normalized.inApp = true;
  } else {
    normalized.inApp = Boolean(normalized.inApp);
  }
  return normalized;
};

// Function to check and send deadline reminders
async function checkDeadlineReminders() {
  try {
    const now = new Date();
    // Slightly wider window than 24h so date-only deadlines + evening reminderTime still evaluate correctly
    const reminderWindowEnd = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    const goalsNeedingReminder = await Goal.find({
      status: { $ne: 'completed' },
      deadline: {
        $exists: true,
        $lte: reminderWindowEnd
      }
    }).populate({ path: 'userId', select: 'name email' });

    const overduePool = await Goal.find({
      status: { $ne: 'completed' },
      deadline: { $exists: true },
      $expr: { $lt: ['$current', '$target'] }
    }).populate({ path: 'userId', select: 'name email' });

    const seen = new Set();
    const combined = [...goalsNeedingReminder, ...overduePool];

    for (const goal of combined) {
      const id = String(goal._id);
      if (seen.has(id)) continue;
      seen.add(id);

      const u = goal.userId;
      if (!u) continue;

      const userId = u._id || u;
      let loginEmail = typeof u === 'object' && u.email ? String(u.email).trim() : '';
      let userName = typeof u === 'object' && u.name ? String(u.name).trim() : '';

      if (!loginEmail || !userName) {
        const lean = await User.findById(userId).select('email name').lean();
        loginEmail = loginEmail || (lean && lean.email ? String(lean.email).trim() : '');
        userName = userName || (lean && lean.name ? String(lean.name).trim() : '') || 'there';
      }
      if (!loginEmail) continue;
      if (!userName) userName = 'there';

      const notifications = goal.notifications || {};
      const effectiveDueAt = getEffectiveDueAt(goal.deadline, notifications.reminderTime);
      const incomplete = (goal.current || 0) < (goal.target || 1);
      const pastDue = now.getTime() > effectiveDueAt.getTime();
      const hoursLeft = (effectiveDueAt - now) / (1000 * 60 * 60);

      const wantsEmail = notifications.email !== false;
      const wantsInApp = notifications.inApp !== false;

      if (!(incomplete && pastDue)) {
        if (notifications.lastMissedDeadlineEmailAt) {
          await Goal.updateOne(
            { _id: goal._id, 'notifications.lastMissedDeadlineEmailAt': { $exists: true } },
            { $unset: { 'notifications.lastMissedDeadlineEmailAt': 1 } }
          ).catch(() => {});
        }
        // fall through to approaching reminders
      } else if (incomplete && pastDue && (wantsEmail || wantsInApp)) {
        // Single notify per overdue episode: atomic claim so scheduler cannot send every few seconds
        const claim = await Goal.updateOne(
          {
            _id: goal._id,
            status: { $ne: 'completed' },
            $expr: { $lt: ['$current', '$target'] },
            $or: [
              { 'notifications.lastMissedDeadlineEmailAt': { $exists: false } },
              { 'notifications.lastMissedDeadlineEmailAt': null }
            ]
          },
          { $set: { 'notifications.lastMissedDeadlineEmailAt': now } }
        );

        if (claim.modifiedCount === 0) {
          continue;
        }

        const personalizedMessage = buildPersonalizedDeadlineReminderMessage({
          userName,
          goalTitle: goal.title,
          effectiveDueAt,
          current: goal.current,
          target: goal.target,
          unit: goal.unit,
          now
        });

        if (wantsInApp) {
          try {
            await createNotification({
              userId,
              type: 'deadline',
              title: `Deadline passed — update "${goal.title}"`,
              message: personalizedMessage,
              data: { goalId: String(goal._id) },
              link: '/goals'
            });
            console.log(`[Goals] Missed-deadline in-app notification for user ${userId} goal "${goal.title}"`);
          } catch (inAppErr) {
            console.error('Missed deadline in-app notification error:', inAppErr);
          }
        }

        if (wantsEmail) {
          try {
            const sent = await emailService.sendMissedDeadlineProgressEmail(loginEmail, {
              subject: `PrepTrack: deadline passed — "${goal.title}" needs an update`,
              message: personalizedMessage
            });
            if (sent) {
              console.log(
                `[Goals] Missed-deadline email sent to account ${loginEmail} for goal "${goal.title}"`
              );
            }
          } catch (emailError) {
            console.error('Missed deadline email error:', emailError);
          }
        }

        continue;
      }

      if (!incomplete || !wantsEmail) continue;

      if (hoursLeft <= 1 && hoursLeft > 0) {
        try {
          const personalizedMessage = buildPersonalizedDeadlineReminderMessage({
            userName,
            goalTitle: goal.title,
            effectiveDueAt,
            current: goal.current,
            target: goal.target,
            unit: goal.unit,
            now
          });
          await emailService.sendDeadlineReminderEmail(loginEmail, {
            goalTitle: goal.title,
            deadline: goal.deadline,
            timeLeft: '1 hour',
            userName,
            personalizedMessage
          });
        } catch (emailError) {
          console.error('Deadline reminder email error:', emailError);
        }
      } else if (hoursLeft <= 24 && hoursLeft > 0) {
        try {
          const personalizedMessage = buildPersonalizedDeadlineReminderMessage({
            userName,
            goalTitle: goal.title,
            effectiveDueAt,
            current: goal.current,
            target: goal.target,
            unit: goal.unit,
            now
          });
          await emailService.sendDeadlineReminderEmail(loginEmail, {
            goalTitle: goal.title,
            deadline: goal.deadline,
            timeLeft: '1 day',
            userName,
            personalizedMessage
          });
        } catch (emailError) {
          console.error('Deadline reminder email error:', emailError);
        }
      }
    }
  } catch (error) {
    console.error('Check deadline reminders error:', error);
  }
}

// Check deadline reminders (call this periodically - no auth required for cron jobs)
router.post('/check-deadlines', async (req, res) => {
  try {
    await checkDeadlineReminders();
    res.json({
      success: true,
      message: 'Deadline reminders checked and sent'
    });
  } catch (error) {
    console.error('Check deadlines error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const {
      status,
      goalType,
      category,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { userId: req.user.id };
    
    if (status) filter.status = status;
    if (goalType) filter.goalType = goalType;
    if (category) filter.category = category;

    const goals = await Goal.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Goal.countDocuments(filter);

    res.json({
      success: true,
      goals,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const goalData = {
      ...req.body,
      userId: req.user.id
    };

    // Ensure deadline is a valid Date
    if (goalData.deadline) {
      goalData.deadline = new Date(goalData.deadline);
      if (isNaN(goalData.deadline.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid deadline format'
        });
      }
      
      // Only generate automatic reminders if custom reminders are not provided
      if (!goalData.reminders || goalData.reminders.length === 0) {
        // Generate reminders based on the deadline
        const reminders = [];
        
        // Add 1 day before deadline reminder (at 9:00 AM)
        const oneDayBefore = new Date(goalData.deadline);
        oneDayBefore.setDate(oneDayBefore.getDate() - 1);
        oneDayBefore.setHours(9, 0, 0, 0);
        
        if (oneDayBefore > new Date()) {
          reminders.push({
            date: oneDayBefore,
            message: `Reminder: "${goalData.title}" deadline is tomorrow!`,
            isSent: false
          });
        }
        
        // Add 1 hour before deadline reminder
        const oneHourBefore = new Date(goalData.deadline);
        oneHourBefore.setHours(oneHourBefore.getHours() - 1);
        
        if (oneHourBefore > new Date()) {
          reminders.push({
            date: oneHourBefore,
            message: `URGENT: "${goalData.title}" deadline in 1 hour!`,
            isSent: false
          });
        }
        
        goalData.reminders = reminders;
      }
    }

    goalData.notifications = normalizeNotifications(
      goalData.notifications || {}
    );

    const goal = await Goal.create(goalData);

    await req.user.addXP(5);

    await createNotification({
      userId: req.user.id,
      type: 'general',
      title: 'Goal created',
      message: `"${goal.title}" has been added to your goals`,
      data: { goalId: goal._id },
      link: '/goals'
    });

    res.status(201).json({
      success: true,
      goal
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    // Get the current goal to preserve fields not being updated
    const existingGoal = await Goal.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!existingGoal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    // Create update object with only the fields being sent
    const updateData = {};
    
    // Only update fields that are actually provided in the request
    const allowedFields = ['title', 'description', 'goalType', 'category', 'target', 'current', 'unit', 'deadline', 'status', 'priority', 'tags', 'notifications'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.notifications) {
      const existingNotifications = existingGoal.notifications || {};
      updateData.notifications = {
        ...existingNotifications,
        ...updateData.notifications
      };
      updateData.notifications = normalizeNotifications(updateData.notifications);
    }

    // Handle deadline specifically - ensure it's a valid Date if provided
    if (req.body.deadline !== undefined) {
      if (req.body.deadline === null || req.body.deadline === '') {
        // Don't update deadline if null/empty is sent
        delete updateData.deadline;
      } else {
        // Convert to Date if it's a string or number
        const deadlineDate = new Date(req.body.deadline);
        if (isNaN(deadlineDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: 'Invalid deadline format'
          });
        }
        updateData.deadline = deadlineDate;
      }
    }

    // Update the goal with only the provided fields
    let goal;
    
    // If deadline is being updated, use findById + save to trigger pre-save hook
    if (updateData.deadline) {
      goal = await Goal.findOne({ _id: req.params.id, userId: req.user.id });
      
      if (!goal) {
        return res.status(404).json({
          success: false,
          message: 'Goal not found'
        });
      }
      
      // Update the fields
      Object.keys(updateData).forEach(key => {
        goal[key] = updateData[key];
      });
      
      await goal.save();
    } else {
      // For other updates, use findOneAndUpdate
      goal = await Goal.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.id },
        updateData,
        { new: true, runValidators: true }
      );
    }

    if (req.body.current && req.body.current > existingGoal.current) {
      await req.user.addXP(2);
    }

    res.json({
      success: true,
      goal
    });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    res.json({
      success: true,
      message: 'Goal deleted successfully'
    });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.post('/:id/progress', async (req, res) => {
  try {
    const { value, note } = req.body;

    const goal = await Goal.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    goal.progress.push({
      date: new Date(),
      value,
      note
    });

    goal.current += value;

    if (goal.current >= goal.target && goal.status !== 'completed') {
      goal.status = 'completed';
      goal.completedAt = new Date();
      await req.user.addXP(20);
      await createNotification({
        userId: req.user.id,
        type: 'goal_completed',
        title: 'Goal completed! 🎉',
        message: `Congratulations! You completed "${goal.title}"`,
        data: { goalId: goal._id },
        link: '/goals'
      });
      
      // Send email notification for goal completion
      try {
        await emailService.sendGoalCompletionEmail(req.user.email, {
          goalTitle: goal.title,
          goalDescription: goal.description,
          target: goal.target,
          completedAt: goal.completedAt,
          userName: req.user.name
        });
      } catch (emailError) {
        console.error('Goal completion email error:', emailError);
      }
    } else {
      await createNotification({
        userId: req.user.id,
        type: 'progress_update',
        title: 'Progress updated',
        message: `Progress on "${goal.title}": ${goal.current}/${goal.target}`,
        data: { goalId: goal._id, current: goal.current, target: goal.target },
        link: '/goals'
      });
    }

    await goal.save();

    res.json({
      success: true,
      goal
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const stats = await Goal.aggregate([
      { $match: { userId: req.user.id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          failed: {
            $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
          }
        }
      }
    ]);

    const categoryStats = await Goal.aggregate([
      { $match: { userId: req.user.id } },
      {
        $group: {
          _id: '$category',
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          }
        }
      }
    ]);

    const result = stats[0] || { total: 0, active: 0, completed: 0, failed: 0 };

    res.json({
      success: true,
      stats: {
        total: result.total,
        active: result.active,
        completed: result.completed,
        failed: result.failed,
        completionRate: result.total > 0 ? (result.completed / result.total * 100).toFixed(1) : 0,
        byCategory: categoryStats
      }
    });
  } catch (error) {
    console.error('Get goal stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
/** Called by HTTP POST /check-deadlines and the server reminder scheduler */
module.exports.checkDeadlineReminders = checkDeadlineReminders;
