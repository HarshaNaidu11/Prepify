const mongoose = require('mongoose');

const interviewWorkspaceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  company: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  checklist: [{
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    done: {
      type: Boolean,
      default: false
    }
  }],
  starNotes: {
    situation: { type: String, trim: true, default: '' },
    task: { type: String, trim: true, default: '' },
    action: { type: String, trim: true, default: '' },
    result: { type: String, trim: true, default: '' }
  },
  reflection: {
    questionsAsked: { type: String, trim: true, default: '' },
    confidenceLevel: { type: Number, min: 1, max: 5, default: 3 }
  }
}, {
  timestamps: true
});

interviewWorkspaceSchema.index({ userId: 1, company: 1 }, { unique: true });

module.exports = mongoose.model('InterviewWorkspace', interviewWorkspaceSchema);
