const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['textbook', 'reference-book', 'website', 'video', 'course', 'article', 'research-paper', 'notes', 'presentation', 'assignment'],
    required: true
  },
  subject: {
    type: String,
    enum: ['computer-science', 'mathematics', 'aptitude', 'programming', 'general-knowledge', 'english', 'reasoning'],
    required: true
  },
  // File upload support
  fileType: {
    type: String,
    enum: ['pdf', 'docx', 'pptx', 'link', 'video', 'image', 'zip', 'other'],
    default: 'other'
  },
  fileName: {
    type: String,
    trim: true
  },
  filePath: {
    type: String,
    trim: true
  },
  fileSize: {
    type: Number,
    default: 0
  },
  fileMimeType: {
    type: String,
    trim: true
  },
  url: {
    type: String,
    trim: true
  },
  author: {
    type: String,
    trim: true
  },
  year: Number,
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  tags: [String],
  topics: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic'
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  estimatedTime: {
    type: String,
    trim: true
  },
  downloads: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  isFree: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companySpecific: [{
    type: String,
    trim: true
  }],
  prerequisites: [{
    type: String,
    trim: true
  }],
  learningObjectives: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Resource', resourceSchema);
