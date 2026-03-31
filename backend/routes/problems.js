const express = require('express');
const Problem = require('../models/Problem');
const protect = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      difficulty,
      platform,
      topic,
      sortBy = 'dateSolved',
      sortOrder = 'desc'
    } = req.query;

    const filter = { userId: req.user.id };
    
    if (difficulty) filter.difficulty = difficulty;
    if (platform) filter.platform = platform;
    if (topic) filter.topics = { $in: [topic] };

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const problems = await Problem.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Problem.countDocuments(filter);

    res.json({
      success: true,
      problems,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get problems error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const problemData = {
      ...req.body,
      userId: req.user.id
    };

    const problem = await Problem.create(problemData);

    await req.user.addXP(10);

    res.status(201).json({
      success: true,
      problem
    });
  } catch (error) {
    console.error('Create problem error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const problem = await Problem.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    res.json({
      success: true,
      problem
    });
  } catch (error) {
    console.error('Update problem error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const problem = await Problem.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    res.json({
      success: true,
      message: 'Problem deleted successfully'
    });
  } catch (error) {
    console.error('Delete problem error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const stats = await Problem.aggregate([
      { $match: { userId: req.user.id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          easy: {
            $sum: { $cond: [{ $eq: ['$difficulty', 'easy'] }, 1, 0] }
          },
          medium: {
            $sum: { $cond: [{ $eq: ['$difficulty', 'medium'] }, 1, 0] }
          },
          hard: {
            $sum: { $cond: [{ $eq: ['$difficulty', 'hard'] }, 1, 0] }
          },
          platforms: { $addToSet: '$platform' },
          topics: { $addToSet: '$topics' }
        }
      }
    ]);

    const weeklyStats = await Problem.aggregate([
      {
        $match: {
          userId: req.user.id,
          dateSolved: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$dateSolved' } },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const result = stats[0] || { total: 0, easy: 0, medium: 0, hard: 0, platforms: [], topics: [] };
    
    res.json({
      success: true,
      stats: {
        total: result.total,
        difficulty: {
          easy: result.easy,
          medium: result.medium,
          hard: result.hard
        },
        platforms: result.platforms.length,
        topics: result.topics.flat().length,
        weekly: weeklyStats
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/heatmap', async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - 1);

    const heatmapData = await Problem.aggregate([
      {
        $match: {
          userId: req.user.id,
          dateSolved: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$dateSolved' } },
          count: { $sum: 1 }
        }
      },
      { sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      heatmap: heatmapData
    });
  } catch (error) {
    console.error('Get heatmap error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get platform-specific solve URL
router.get('/:id/solve-url', async (req, res) => {
  try {
    const problem = await Problem.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Generate platform-specific URL
    const templates = {
      leetcode: `https://leetcode.com/problems/${problem.externalProblemId}`,
      codeforces: `https://codeforces.com/problemset/problem/${problem.externalProblemId}`,
      hackerrank: `https://www.hackerrank.com/challenges/${problem.externalProblemId}`,
      geeksforgeeks: `https://practice.geeksforgeeks.org/problems/${problem.externalProblemId}`,
      codingninjas: `https://www.codingninjas.com/studio/problem/${problem.externalProblemId}`,
      other: problem.url
    };

    const solveUrl = templates[problem.platform] || problem.url;

    res.json({
      success: true,
      url: solveUrl,
      platform: problem.platform
    });
  } catch (error) {
    console.error('Get solve URL error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Mark problem as solved
router.patch('/:id/solve', async (req, res) => {
  try {
    const problem = await Problem.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { 
        isSolved: true,
        solvedAt: new Date()
      },
      { new: true }
    );

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Award XP for solving problem
    await req.user.addXP(20);

    res.json({
      success: true,
      message: 'Problem marked as solved',
      problem
    });
  } catch (error) {
    console.error('Mark as solved error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
