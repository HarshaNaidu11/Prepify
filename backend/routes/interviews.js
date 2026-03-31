const express = require('express');
const Interview = require('../models/Interview');
const InterviewWorkspace = require('../models/InterviewWorkspace');
const protect = require('../middleware/auth');
const { createNotification } = require('../utils/notifications');
const mongoose = require('mongoose');

const router = express.Router();

router.use(protect);

router.get('/workspace/:company', async (req, res) => {
  try {
    const company = decodeURIComponent(req.params.company || '').trim();
    if (!company) {
      return res.status(400).json({ success: false, message: 'Company is required' });
    }

    let workspace = await InterviewWorkspace.findOne({
      userId: req.user.id,
      company
    });

    if (!workspace) {
      workspace = await InterviewWorkspace.create({
        userId: req.user.id,
        company,
        checklist: [
          { text: 'Research panel', done: false },
          { text: 'Prep questions', done: false },
          { text: 'Tech check', done: false }
        ],
        starNotes: { situation: '', task: '', action: '', result: '' },
        reflection: { questionsAsked: '', confidenceLevel: 3 }
      });
    }

    res.json({ success: true, workspace });
  } catch (error) {
    console.error('Get workspace error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.put('/workspace/:company', async (req, res) => {
  try {
    const company = decodeURIComponent(req.params.company || '').trim();
    if (!company) {
      return res.status(400).json({ success: false, message: 'Company is required' });
    }

    const payload = {
      checklist: Array.isArray(req.body.checklist) ? req.body.checklist : [],
      starNotes: req.body.starNotes || { situation: '', task: '', action: '', result: '' },
      reflection: req.body.reflection || { questionsAsked: '', confidenceLevel: 3 }
    };

    const workspace = await InterviewWorkspace.findOneAndUpdate(
      { userId: req.user.id, company },
      { $set: payload },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, workspace });
  } catch (error) {
    console.error('Update workspace error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const {
      status,
      result,
      company,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { userId: req.user.id };
    
    if (status) filter.status = status;
    if (result) filter.result = result;
    if (company) filter.company = { $regex: company, $options: 'i' };

    const interviews = await Interview.find(filter)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Interview.countDocuments(filter);

    res.json({
      success: true,
      interviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get interviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const interviewData = {
      ...req.body,
      userId: req.user.id
    };

    const interview = await Interview.create(interviewData);

    await req.user.addXP(15);

    await createNotification({
      userId: req.user.id,
      type: 'interview_reminder',
      title: 'Interview logged',
      message: `Interview at ${interview.company || 'Company'} has been added to your tracker`,
      data: { interviewId: interview._id },
      link: '/interviews'
    });

    res.status(201).json({
      success: true,
      interview
    });
  } catch (error) {
    console.error('Create interview error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const interview = await Interview.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found'
      });
    }

    res.json({
      success: true,
      interview
    });
  } catch (error) {
    console.error('Update interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const interview = await Interview.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found'
      });
    }

    res.json({
      success: true,
      message: 'Interview deleted successfully'
    });
  } catch (error) {
    console.error('Delete interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/upcoming', async (req, res) => {
  try {
    const upcoming = await Interview.find({
      userId: req.user.id,
      date: { $gt: new Date() },
      status: 'scheduled'
    }).sort({ date: 1 });

    res.json({
      success: true,
      interviews: upcoming
    });
  } catch (error) {
    console.error('Get upcoming interviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);

    const stats = await Interview.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          scheduled: {
            $sum: { $cond: [{ $eq: ['$status', 'scheduled'] }, 1, 0] }
          },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          selected: {
            $sum: { $cond: [{ $eq: ['$result', 'selected'] }, 1, 0] }
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$result', 'rejected'] }, 1, 0] }
          }
        }
      }
    ]);

    const companyStats = await Interview.aggregate([
      { $match: { userId: userObjectId, status: 'completed' } },
      {
        $group: {
          _id: '$company',
          count: { $sum: 1 },
          selected: {
            $sum: { $cond: [{ $eq: ['$result', 'selected'] }, 1, 0] }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const roundStats = await Interview.aggregate([
      { $match: { userId: userObjectId, status: 'completed' } },
      {
        $group: {
          _id: '$round',
          total: { $sum: 1 },
          success: {
            $sum: { $cond: [{ $in: ['$result', ['selected', 'next round']] }, 1, 0] }
          }
        }
      }
    ]);

    const result = stats[0] || { total: 0, scheduled: 0, completed: 0, selected: 0, rejected: 0 };

    res.json({
      success: true,
      stats: {
        total: result.total,
        scheduled: result.scheduled,
        completed: result.completed,
        selected: result.selected,
        rejected: result.rejected,
        successRate: result.completed > 0 ? (result.selected / result.completed * 100).toFixed(1) : 0,
        byCompany: companyStats,
        byRound: roundStats
      }
    });
  } catch (error) {
    console.error('Get interview stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
