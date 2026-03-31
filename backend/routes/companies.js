const express = require('express');
const Company = require('../models/Company');
const User = require('../models/User');
const protect = require('../middleware/auth');

const router = express.Router();
const FAANG_NAMES = ['meta', 'facebook', 'amazon', 'apple', 'netflix', 'google'];

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const {
      search,
      difficulty,
      industry,
      faang,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { isActive: true };
    if (faang === 'true') {
      filter.$or = FAANG_NAMES.map((name) => ({
        name: { $regex: name, $options: 'i' }
      }));
    }
    
    if (search) {
      const searchOr = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
        delete filter.$or;
      } else {
        filter.$or = searchOr;
      }
    }
    
    if (difficulty) filter['preparation.difficulty'] = difficulty;
    if (industry) filter.industry = { $regex: industry, $options: 'i' };

    const companies = await Company.find(filter)
      .select('name logo industry size brief preparation.difficulty preparation.timeToPrepare preparation.interviewProcess tags')
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Company.countDocuments(filter);

    res.json({
      success: true,
      companies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, industry, website, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Company name is required'
      });
    }

    const existing = await Company.findOne({ name: { $regex: `^${name.trim()}$`, $options: 'i' } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Company already exists'
      });
    }

    const company = await Company.create({
      name: name.trim(),
      industry: industry || 'Technology',
      website: website || '',
      description: description || '',
      tags: ['faang-prep', 'community-added'],
      preparation: {
        difficulty: 'medium',
        timeToPrepare: '1-2 months',
        keyTopics: [{ topic: 'Data Structures and Algorithms', importance: 'high' }],
        commonQuestions: [{ question: 'Tell me about yourself.', category: 'behavioral', frequency: 'often' }],
        interviewProcess: [{ round: 'Screening', description: 'Recruiter/phone screening', duration: '30-45 mins', type: 'screening' }]
      },
      statistics: {
        totalApplications: 0,
        totalSelections: 0,
        averageDifficulty: 0
      },
      isActive: true
    });

    res.status(201).json({
      success: true,
      company
    });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.json({
      success: true,
      company
    });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.put('/:id/brief', async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    const sanitizeList = (arr) =>
      (Array.isArray(arr) ? arr : [])
        .map((v) => String(v || '').trim())
        .filter(Boolean)
        .slice(0, 20);

    const coreValues = sanitizeList(req.body?.coreValues);
    const techStack = sanitizeList(req.body?.techStack);
    const interviewRounds = sanitizeList(req.body?.interviewRounds);

    company.brief = {
      coreValues,
      techStack,
      interviewRounds
    };

    // Keep interview process in sync so existing analytics/details continue to work.
    company.preparation.interviewProcess = interviewRounds.map((round) => ({
      round,
      description: '',
      duration: '',
      type: 'technical'
    }));

    await company.save();

    res.json({
      success: true,
      company
    });
  } catch (error) {
    console.error('Update company brief error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

router.post('/:id/experiences', async (req, res) => {
  try {
    const {
      position,
      experience,
      difficulty,
      rounds,
      result,
      salaryOffered
    } = req.body;

    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    const newExperience = {
      userId: req.user.id,
      position,
      experience,
      difficulty,
      rounds,
      result,
      salaryOffered,
      date: new Date()
    };

    company.experiences.push(newExperience);
    company.statistics.totalApplications += 1;
    
    if (result === 'selected') {
      company.statistics.totalSelections += 1;
    }

    company.statistics.averageDifficulty = 
      (company.statistics.averageDifficulty * (company.statistics.totalApplications - 1) + 
      getDifficultyValue(difficulty)) / company.statistics.totalApplications;
    
    company.statistics.lastUpdated = new Date();

    await company.save();

    await req.user.addXP(25);

    res.status(201).json({
      success: true,
      experience: newExperience
    });
  } catch (error) {
    console.error('Add experience error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/recommendations/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('skills targetCompanies skillLevel');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const skills = Array.isArray(user.skills) ? user.skills : [];
    const targetCompanies = Array.isArray(user.targetCompanies) ? user.targetCompanies : [];
    const skillLevel = user.skillLevel || 'beginner';

    const recommendations = await Company.aggregate([
      { $match: { isActive: true } },
      {
        $addFields: {
          skillMatch: {
            $size: {
              $setIntersection: [
                skills,
                { $map: { input: { $ifNull: ['$preparation.keyTopics', []] }, as: 'topic', in: '$$topic.topic' } }
              ]
            }
          },
          targetMatch: {
            $size: {
              $setIntersection: [
                targetCompanies,
                ['$name']
              ]
            }
          }
        }
      },
      {
        $addFields: {
          score: {
            $add: [
              { $multiply: ['$skillMatch', 10] },
              { $multiply: ['$targetMatch', 20] },
              { $cond: [{ $eq: ['$preparation.difficulty', skillLevel] }, 15, 0] }
            ]
          }
        }
      },
      { $sort: { score: -1 } },
      { $limit: 5 },
      {
        $project: {
          name: 1,
          logo: 1,
          industry: 1,
          'preparation.difficulty': 1,
          'preparation.timeToPrepare': 1,
          score: 1
        }
      }
    ]);

    res.json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

function getDifficultyValue(difficulty) {
  const values = { easy: 1, medium: 2, hard: 3 };
  return values[difficulty] || 2;
}

module.exports = router;
