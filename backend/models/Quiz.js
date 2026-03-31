const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  topic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: true
  },
  timeLimit: {
    type: Number,
    default: 1800 // 30 minutes in seconds
  },
  passingScore: {
    type: Number,
    default: 70
  },
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MCQ'
  }],
  instructions: {
    type: String,
    trim: true
  },
  isRandomized: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Quiz', quizSchema);
