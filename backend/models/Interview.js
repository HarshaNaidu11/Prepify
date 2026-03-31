const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  position: {
    type: String,
    trim: true,
    maxlength: [100, 'Position cannot exceed 100 characters']
  },
  round: {
    type: String,
    required: [true, 'Round is required'],
    enum: ['screening', 'technical', 'behavioral', 'managerial', 'hr', 'final', 'other'],
    lowercase: true
  },
  roundNumber: {
    type: Number,
    min: 1
  },
  date: {
    type: Date,
    required: [true, 'Interview date is required']
  },
  duration: {
    type: Number,
    min: 1
  },
  interviewType: {
    type: String,
    enum: ['online', 'offline', 'phone', 'video'],
    default: 'video'
  },
  interviewer: {
    name: {
      type: String,
      trim: true
    },
    designation: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      trim: true
    }
  },
  questions: [{
    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Question cannot exceed 500 characters']
    },
    type: {
      type: String,
      enum: ['technical', 'behavioral', 'situational', 'puzzle', 'coding'],
      required: true
    },
    topic: {
      type: String,
      trim: true
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium'
    },
    yourAnswer: {
      type: String,
      trim: true
    },
    feedback: {
      type: String,
      trim: true
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    }
  }],
  overallFeedback: {
    type: String,
    trim: true,
    maxlength: [1000, 'Feedback cannot exceed 1000 characters']
  },
  result: {
    type: String,
    enum: ['selected', 'rejected', 'pending', 'next round', 'on hold'],
    default: 'pending'
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
    default: 'scheduled'
  },
  preparation: {
    topicsStudied: [{
      type: String,
      trim: true
    }],
    hoursSpent: {
      type: Number,
      default: 0
    },
    mockInterviews: {
      type: Number,
      default: 0
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  followUpActions: [{
    action: {
      type: String,
      required: true,
      trim: true
    },
    deadline: {
      type: Date
    },
    completed: {
      type: Boolean,
      default: false
    }
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  salary: {
    type: Number
  },
  location: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

interviewSchema.virtual('isUpcoming').get(function() {
  return this.date > new Date() && this.status === 'scheduled';
});

interviewSchema.virtual('daysUntilInterview').get(function() {
  const now = new Date();
  const diffTime = this.date - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

interviewSchema.index({ userId: 1, date: -1 });
interviewSchema.index({ userId: 1, company: 1 });
interviewSchema.index({ userId: 1, status: 1 });
interviewSchema.index({ userId: 1, result: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
