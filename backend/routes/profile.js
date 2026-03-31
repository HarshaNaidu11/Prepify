const express = require('express');
const protect = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const user = await req.user.populate('achievements');
    
    res.json({
      success: true,
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        college: user.college,
        branch: user.branch,
        targetCompanies: user.targetCompanies,
        skills: user.skills,
        skillLevel: user.skillLevel,
        preparationStage: user.preparationStage,
        avatar: user.avatar,
        githubProfile: user.githubProfile,
        linkedinProfile: user.linkedinProfile,
        resume: user.resume,
        streak: user.streak,
        xp: user.xp,
        level: user.level,
        achievements: user.achievements,
        preferences: user.preferences,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.put('/', async (req, res) => {
  try {
    const allowedFields = [
      'name', 'college', 'branch', 'targetCompanies', 'skills',
      'skillLevel', 'preparationStage', 'githubProfile', 'linkedinProfile',
      'preferences', 'avatar'
    ];

    const updateData = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        college: user.college,
        branch: user.branch,
        targetCompanies: user.targetCompanies,
        skills: user.skills,
        skillLevel: user.skillLevel,
        preparationStage: user.preparationStage,
        avatar: user.avatar,
        githubProfile: user.githubProfile,
        linkedinProfile: user.linkedinProfile,
        resume: user.resume,
        streak: user.streak,
        xp: user.xp,
        level: user.level,
        achievements: user.achievements,
        preferences: user.preferences
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during profile update'
    });
  }
});

module.exports = router;
