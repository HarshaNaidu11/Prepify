const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Goal title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  goalType: {
    type: String,
    required: [true, 'Goal type is required'],
    enum: ['daily', 'weekly', 'monthly', 'custom'],
    lowercase: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['coding', 'aptitude', 'interview', 'topic', 'company', 'other'],
    lowercase: true
  },
  target: {
    type: Number,
    required: [true, 'Target is required'],
    min: 1
  },
  current: {
    type: Number,
    default: 0,
    min: 0
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['problems', 'hours', 'topics', 'days', 'companies', 'interviews', 'course', 'projects', 'mastery'],
    lowercase: true
  },
  deadline: {
    type: Date,
    required: [true, 'Deadline is required']
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'paused', 'failed'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  progress: [{
    date: {
      type: Date,
      default: Date.now
    },
    value: {
      type: Number,
      required: true
    },
    note: {
      type: String,
      trim: true,
      maxlength: [200, 'Note cannot exceed 200 characters']
    }
  }],
  notifications: {
    email: {
      type: Boolean,
      default: true
    },
    inApp: {
      type: Boolean,
      default: true
    },
    reminderTime: {
      type: String,
      default: '09:00',
      validate: {
        validator: function (value) {
          return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
        },
        message: 'Reminder time must be in HH:mm format'
      }
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'daily'
    },
    /** Throttle repeated “deadline passed / update progress” emails */
    lastMissedDeadlineEmailAt: {
      type: Date
    }
  },
  reminders: [{
    date: {
      type: Date,
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    isSent: {
      type: Boolean,
      default: false
    }
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

goalSchema.virtual('progressPercentage').get(function() {
  if (this.target === 0) return 0;
  return Math.min((this.current / this.target) * 100, 100);
});

goalSchema.virtual('isOverdue').get(function() {
  return this.deadline < new Date() && this.status !== 'completed';
});

goalSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const diffTime = this.deadline - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

goalSchema.pre('save', function(next) {
  if (this.current >= this.target && this.status !== 'completed') {
    this.status = 'completed';
    this.completedAt = new Date();
  }
  
  // Auto-set reminder times based on deadline - ONLY on updates when deadline is modified
  // Don't run on new documents (this.isNew) to preserve custom reminder times
  if (this.deadline && this.isModified('deadline') && !this.isNew) {
    this.reminders = [];
    
    // Add 1 day before deadline reminder (at 9:00 AM)
    const oneDayBefore = new Date(this.deadline);
    oneDayBefore.setDate(oneDayBefore.getDate() - 1);
    oneDayBefore.setHours(9, 0, 0, 0);
    
    if (oneDayBefore > new Date()) {
      this.reminders.push({
        date: oneDayBefore,
        message: `Reminder: "${this.title}" deadline is tomorrow!`,
        isSent: false
      });
    }
    
    // Add 1 hour before deadline reminder
    const oneHourBefore = new Date(this.deadline);
    oneHourBefore.setHours(oneHourBefore.getHours() - 1);
    
    if (oneHourBefore > new Date()) {
      this.reminders.push({
        date: oneHourBefore,
        message: `URGENT: "${this.title}" deadline in 1 hour!`,
        isSent: false
      });
    }
  }
  
  next();
});

goalSchema.index({ userId: 1, status: 1 });
goalSchema.index({ userId: 1, goalType: 1 });
goalSchema.index({ userId: 1, deadline: 1 });
goalSchema.index({ userId: 1, category: 1 });

module.exports = mongoose.model('Goal', goalSchema);
