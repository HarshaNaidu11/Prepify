const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: false // null for dynamically generated quizzes
  },
  subject: { type: String, trim: true }, // for dynamic quizzes
  difficulty: { type: String, trim: true }, // for dynamic quizzes
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  totalQuestions: {
    type: Number,
    required: true
  },
  correctAnswers: {
    type: Number,
    required: true
  },
  passed: {
    type: Boolean,
    default: false
  },
  timeTaken: {
    type: Number,
    default: 0 // seconds
  },
  answers: [{
    questionIndex: Number,
    selectedAnswer: Number,
    correct: Boolean
  }]
}, {
  timestamps: true
});

quizAttemptSchema.index({ user: 1, createdAt: -1 });
quizAttemptSchema.index({ quiz: 1, user: 1 });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
