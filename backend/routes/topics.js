const express = require('express');
const router = express.Router();
const Topic = require('../models/Topic');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

// Get all topics with search and filtering
router.get('/', auth, async (req, res) => {
  try {
    const search = req.query.search;
    const category = req.query.category;
    const difficulty = req.query.difficulty;
    const page = req.query.page;
    const limit = req.query.limit;

    const parsedPage = parseInt(page) || 1;
    const parsedLimit = parseInt(limit) || 20;
    
    let query = { isActive: true, createdBy: req.user.id };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: search } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    const topics = await Topic.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(parsedLimit)
      .skip((parsedPage - 1) * parsedLimit);

    const total = await Topic.countDocuments(query);

    res.json({
      success: true,
      topics,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        pages: Math.ceil(total / parsedLimit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get single topic
router.get('/:id', auth, async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('resources');

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    res.json({
      success: true,
      topic
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create new topic
router.post('/', auth, async (req, res) => {
  try {
    const name = req.body.name;
    const description = req.body.description;
    const category = req.body.category;
    const difficulty = req.body.difficulty;
    const prerequisites = req.body.prerequisites;
    const learningObjectives = req.body.learningObjectives;
    const resources = req.body.resources;
    const tags = req.body.tags;

    const topic = new Topic({
      name,
      description,
      category,
      difficulty,
      prerequisites: prerequisites ? prerequisites.split(',').map(p => p.trim()) : [],
      learningObjectives: learningObjectives ? learningObjectives.split(',').map(obj => obj.trim()) : [],
      resources: resources || [],
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      createdBy: req.user.id
    });

    await topic.save();

    res.status(201).json({
      success: true,
      topic
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update topic
router.put('/:id', auth, async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Check if user owns this topic
    if (topic.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own topics'
      });
    }

    const name = req.body.name;
    const description = req.body.description;
    const category = req.body.category;
    const difficulty = req.body.difficulty;
    const prerequisites = req.body.prerequisites;
    const learningObjectives = req.body.learningObjectives;
    const resources = req.body.resources;
    const tags = req.body.tags;

    if (name) topic.name = name;
    if (description) topic.description = description;
    if (category) topic.category = category;
    if (difficulty) topic.difficulty = difficulty;
    if (prerequisites) topic.prerequisites = prerequisites.split(',').map(p => p.trim());
    if (learningObjectives) topic.learningObjectives = learningObjectives.split(',').map(obj => obj.trim());
    if (resources) topic.resources = resources;
    if (tags) topic.tags = tags.split(',').map(tag => tag.trim());

    await topic.save();

    res.json({
      success: true,
      topic
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete topic
router.delete('/:id', auth, async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Check if user owns this topic
    if (topic.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own topics'
      });
    }

    await Topic.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Topic deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
