const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  website: {
    type: String,
    trim: true
  },
  logo: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  industry: {
    type: String,
    trim: true
  },
  size: {
    type: String,
    enum: ['startup', 'small', 'medium', 'large', 'enterprise']
  },
  headquarters: {
    type: String,
    trim: true
  },
  brief: {
    coreValues: [{ type: String, trim: true }],
    techStack: [{ type: String, trim: true }],
    interviewRounds: [{ type: String, trim: true }]
  },
  preparation: {
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'very hard'],
      default: 'medium'
    },
    timeToPrepare: {
      type: String,
      enum: ['1-2 weeks', '3-4 weeks', '1-2 months', '2-3 months', '3+ months']
    },
    keyTopics: [{
      topic: {
        type: String,
        required: true,
        trim: true
      },
      importance: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
      }
    }],
    commonQuestions: [{
      question: {
        type: String,
        required: true,
        trim: true
      },
      category: {
        type: String,
        enum: ['technical', 'behavioral', 'situational', 'coding'],
        required: true
      },
      frequency: {
        type: String,
        enum: ['rare', 'sometimes', 'often', 'very often'],
        default: 'sometimes'
      }
    }],
    interviewProcess: [{
      round: {
        type: String,
        required: true,
        trim: true
      },
      description: {
        type: String,
        trim: true
      },
      duration: {
        type: String,
        trim: true
      },
      type: {
        type: String,
        enum: ['screening', 'technical', 'behavioral', 'managerial', 'hr', 'coding', 'system design']
      }
    }],
    salary: {
      fresher: {
        min: Number,
        max: Number,
        currency: {
          type: String,
          default: 'USD'
        }
      },
      experienced: {
        min: Number,
        max: Number,
        currency: {
          type: String,
          default: 'USD'
        }
      }
    },
    benefits: [{
      type: String,
      trim: true
    }],
    workCulture: {
      type: String,
      trim: true,
      maxlength: [500, 'Work culture description cannot exceed 500 characters']
    }
  },
  experiences: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    position: {
      type: String,
      trim: true
    },
    experience: {
      type: String,
      required: true,
      trim: true,
      maxlength: [2000, 'Experience cannot exceed 2000 characters']
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true
    },
    rounds: [{
      round: String,
      questions: [String],
      feedback: String
    }],
    result: {
      type: String,
      enum: ['selected', 'rejected', 'pending'],
      required: true
    },
    salaryOffered: Number,
    date: {
      type: Date,
      default: Date.now
    },
    helpful: {
      type: Number,
      default: 0
    }
  }],
  statistics: {
    totalApplications: {
      type: Number,
      default: 0
    },
    totalSelections: {
      type: Number,
      default: 0
    },
    averageDifficulty: {
      type: Number,
      default: 0
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

companySchema.index({ name: 1 });
companySchema.index({ 'preparation.difficulty': 1 });
companySchema.index({ tags: 1 });

module.exports = mongoose.model('Company', companySchema);
