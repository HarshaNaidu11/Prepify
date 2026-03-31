const express = require('express');
const router = express.Router();
const Problem = require('../models/Problem');
const Goal = require('../models/Goal');
const Interview = require('../models/Interview');
const QuizAttempt = require('../models/QuizAttempt');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

// Get dashboard analytics
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Problem statistics
    const problemStats = await Problem.aggregate([
      {
        $match: { userId: new mongoose.Types.ObjectId(userId) }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          easy: { $sum: { $cond: [{ $eq: ['$difficulty', 'easy'] }, 1, 0] } },
          medium: { $sum: { $cond: [{ $eq: ['$difficulty', 'medium'] }, 1, 0] } },
          hard: { $sum: { $cond: [{ $eq: ['$difficulty', 'hard'] }, 1, 0] } },
          thisWeek: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ['$dateSolved', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)] }
                  ]
                },
                1,
                0
              ]
            }
          },
          thisMonth: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ['$dateSolved', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    // Goal statistics
    const goalStats = await Goal.aggregate([
      {
        $match: { userId: new mongoose.Types.ObjectId(userId) }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }
        }
      }
    ]);

    // Interview statistics
    const interviewStats = await Interview.aggregate([
      {
        $match: { userId: new mongoose.Types.ObjectId(userId) }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          upcoming: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ['$date', new Date()] }
                  ]
                },
                1,
                0
              ]
            }
          },
          completed: { $sum: { $cond: [{ $eq: ['$result', 'selected'] }, 1, 0] } }
        }
      }
    ]);

    // Weekly activity
    const weeklyActivity = await Problem.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          dateSolved: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: { $dateToString: { date: "$dateSolved", format: "%Y-%m-%d" } },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id": 1 }
      }
    ]);

    // Topic progress
    const topicProgress = await Problem.aggregate([
      {
        $match: { userId: new mongoose.Types.ObjectId(userId) }
      },
      { $unwind: '$topics' },
      {
        $group: {
          _id: '$topics',
          count: { $sum: 1 },
          easy: { $sum: { $cond: [{ $eq: ['$difficulty', 'easy'] }, 1, 0] } },
          medium: { $sum: { $cond: [{ $eq: ['$difficulty', 'medium'] }, 1, 0] } },
          hard: { $sum: { $cond: [{ $eq: ['$difficulty', 'hard'] }, 1, 0] } }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Platform statistics
    const platformStats = await Problem.aggregate([
      {
        $match: { userId: new mongoose.Types.ObjectId(userId) }
      },
      {
        $group: {
          _id: '$platform',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // MCQ topic-wise strength data
    const mcqTopicStrength = await QuizAttempt.aggregate([
      {
        $match: { user: new mongoose.Types.ObjectId(userId) }
      },
      {
        $group: {
          _id: '$subject',
          attempts: { $sum: 1 },
          totalQuestions: { $sum: '$totalQuestions' },
          correctAnswers: { $sum: '$correctAnswers' },
          avgScore: { $avg: '$score' },
          avgTimeTaken: { $avg: '$timeTaken' },
          bestScore: { $max: '$score' },
          passedCount: {
            $sum: { $cond: ['$passed', 1, 0] }
          }
        }
      },
      {
        $addFields: {
          accuracy: {
            $multiply: [
              { $divide: ['$correctAnswers', '$totalQuestions'] },
              100
            ]
          }
        }
      },
      {
        $project: {
          _id: 0,
          subject: '$_id',
          attempts: 1,
          totalQuestions: 1,
          correctAnswers: 1,
          avgScore: { $round: ['$avgScore', 1] },
          avgTimeTaken: { $round: ['$avgTimeTaken', 1] },
          bestScore: 1,
          passedCount: 1,
          accuracy: { $round: ['$accuracy', 1] }
        }
      },
      { $sort: { avgScore: -1 } },
      { $limit: 10 }
    ]);

    const problems = problemStats[0] || { total: 0, easy: 0, medium: 0, hard: 0, thisWeek: 0, thisMonth: 0 };
    const goals = goalStats[0] || { total: 0, active: 0, completed: 0 };
    const interviews = interviewStats[0] || { total: 0, upcoming: 0, completed: 0 };

    res.json({
      success: true,
      dashboard: {
        problems,
        goals,
        interviews,
        weeklyActivity,
        topicProgress,
        platformStats,
        mcqTopicStrength
      }
    });
  } catch (error) {
    console.error('Analytics dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get progress data for charts
router.get('/progress', auth, async (req, res) => {
  try {
    const { timeframe = '30' } = req.query;
    const userId = req.user.id;
    
    const startDate = new Date(Date.now() - parseInt(timeframe) * 24 * 60 * 60 * 1000);

    const progress = await Problem.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          dateSolved: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { date: "$dateSolved", format: "%Y-%m-%d" } },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id": 1 }
      }
    ]);

    res.json({
      success: true,
      progress
    });
  } catch (error) {
    console.error('Progress data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get recommendations
router.get('/recommendations', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user's recent activity
    const recentProblems = await Problem.find({ userId })
      .sort({ dateSolved: -1 })
      .limit(10);

    const recommendations = [];
    
    // Simple recommendation logic
    if (recentProblems.length > 0) {
      const avgDifficulty = recentProblems.reduce((acc, p) => {
        const difficultyScore = p.difficulty === 'easy' ? 1 : p.difficulty === 'medium' ? 2 : 3;
        return acc + difficultyScore;
      }, 0) / recentProblems.length;

      if (avgDifficulty < 1.5) {
        recommendations.push({
          type: 'difficulty',
          title: 'Try Medium Problems',
          description: 'You\'re doing great with easy problems! Consider trying some medium difficulty problems to challenge yourself.',
          priority: 'medium'
        });
      }

      const recentTopics = [...new Set(recentProblems.flatMap(p => p.topics || []))];
      if (recentTopics.length < 3) {
        recommendations.push({
          type: 'topics',
          title: 'Explore More Topics',
          description: 'Try solving problems from different topics to broaden your knowledge.',
          priority: 'low'
        });
      }
    } else {
      recommendations.push({
        type: 'getting_started',
        title: 'Start Solving Problems',
        description: 'Begin your preparation journey by solving some coding problems. Start with easy problems to build confidence.',
        priority: 'high'
      });
    }

    res.json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
