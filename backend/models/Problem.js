const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Problem title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  platform: {
    type: String,
    required: [true, 'Platform is required'],
    enum: ['leetcode', 'codeforces', 'hackerrank', 'geeksforgeeks', 'codingninjas', 'other'],
    lowercase: true
  },
  problemId: {
    type: String,
    trim: true
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty is required'],
    enum: ['easy', 'medium', 'hard'],
    lowercase: true
  },
  topics: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  solution: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  timeTaken: {
    type: Number,
    min: 0
  },
  attempts: {
    type: Number,
    default: 1,
    min: 1
  },
  hintUsed: {
    type: Boolean,
    default: false
  },
  editorialRead: {
    type: Boolean,
    default: false
  },
  url: {
    type: String,
    required: [true, 'Problem URL is required'],
    trim: true
  },
  // Aggregator specific fields
  isSolved: {
    type: Boolean,
    default: false
  },
  solvedAt: {
    type: Date
  },
  externalProblemId: {
    type: String,
    required: true,
    trim: true
  },
  acceptanceRate: {
    type: Number,
    min: 0,
    max: 100
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  dateSolved: {
    type: Date,
    default: Date.now
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  lastReviewed: {
    type: Date
  },
  confidence: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  isMarkedForReview: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Platform URL templates
problemSchema.methods.getPlatformUrl = function() {
  const templates = {
    leetcode: `https://leetcode.com/problems/${this.externalProblemId}`,
    codeforces: `https://codeforces.com/problemset/problem/${this.externalProblemId}`,
    hackerrank: `https://www.hackerrank.com/challenges/${this.externalProblemId}`,
    geeksforgeeks: `https://practice.geeksforgeeks.org/problems/${this.externalProblemId}`,
    codingninjas: `https://www.codingninjas.com/studio/problem/${this.externalProblemId}`,
    other: this.url
  };
  
  return templates[this.platform] || this.url;
};

problemSchema.index({ userId: 1, dateSolved: -1 });
problemSchema.index({ userId: 1, difficulty: 1 });
problemSchema.index({ userId: 1, topics: 1 });
problemSchema.index({ userId: 1, platform: 1 });
problemSchema.index({ externalProblemId: 1, platform: 1 });

module.exports = mongoose.model('Problem', problemSchema);
