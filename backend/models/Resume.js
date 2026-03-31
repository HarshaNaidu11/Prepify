const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  personalInfo: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 500
    }
  },
  education: [{
    institution: {
      type: String,
      required: true,
      trim: true
    },
    degree: {
      type: String,
      required: true,
      trim: true
    },
    branch: {
      type: String,
      required: true,
      trim: true
    },
    startYear: {
      type: Number,
      required: true
    },
    endYear: {
      type: Number,
      required: true
    },
    cgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    }
  }],
  experience: [{
    company: {
      type: String,
      trim: true
    },
    position: {
      type: String,
      trim: true
    },
    duration: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    technologies: [String]
  }],
  skills: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'intermediate'
    },
    experience: {
      type: String,
      enum: ['0-1', '1-3', '3-5', '5+']
    }
  }],
  projects: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    technologies: [String],
    url: String,
    startDate: Date,
    endDate: Date
  }],
  achievements: [{
    title: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    date: Date,
    type: {
      type: String,
      enum: ['academic', 'professional', 'competition', 'certification']
    }
  }],
  resumeScore: {
    overall: {
      type: Number,
      min: 0,
      max: 100
    },
    sections: {
      structure: {
        type: Number,
        min: 0,
        max: 20
      },
      content: {
        type: Number,
        min: 0,
        max: 30
      },
      formatting: {
        type: Number,
        min: 0,
        max: 20
      },
      keywords: {
        type: Number,
        min: 0,
        max: 15
      },
      length: {
        type: Number,
        min: 0,
        max: 10
      }
    },
    suggestions: [{
      type: String,
      trim: true
    }],
    lastAnalyzed: Date
  },
  // New fields for ATS analysis
  atsAnalysis: {
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    skills: {
      found: [String],
      missing: [String],
      score: {
        type: Number,
        min: 0,
        max: 40
      }
    },
    experience: {
      score: {
        type: Number,
        min: 0,
        max: 25
      },
      feedback: [String]
    },
    education: {
      score: {
        type: Number,
        min: 0,
        max: 20
      },
      feedback: [String]
    },
    format: {
      score: {
        type: Number,
        min: 0,
        max: 15
      },
      feedback: [String]
    },
    missingSkills: [String]
  },
  originalText: {
    type: String,
    trim: true
  },
  lastAnalyzed: {
    type: Date,
    default: Date.now
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Resume', resumeSchema);
