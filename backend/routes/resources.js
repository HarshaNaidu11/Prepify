const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const Topic = require('../models/Topic');
const auth = require('../middleware/auth');
const { uploadResourceFile, uploadMultipleFiles } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// Get all resources with filtering
router.get('/', auth, async (req, res) => {
  try {
    const {
      search,
      type,
      subject,
      topic,
      isFree,
      page = 1,
      limit = 20
    } = req.query;

    let query = { isActive: true, addedBy: req.user.id };
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: search } }
      ];
    }

    if (type) {
      query.type = type;
    }

    if (subject) {
      query.subject = subject;
    }

    if (topic) {
      query.topics = topic;
    }

    if (isFree !== undefined) {
      query.isFree = isFree === 'true';
    }

    const resources = await Resource.find(query)
      .populate('topics', 'name')
      .populate('addedBy', 'name email')
      .sort({ rating: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Resource.countDocuments(query);

    res.json({
      success: true,
      resources,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get resources for a specific topic
router.get('/topic/:topicId', auth, async (req, res) => {
  try {
    const resources = await Resource.find({ 
      topics: req.params.topicId,
      isActive: true,
      addedBy: req.user.id 
    })
      .populate('topics', 'name')
      .populate('addedBy', 'name email')
      .sort({ rating: -1 });

    res.json({
      success: true,
      resources
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create new resource
router.post('/', auth, async (req, res) => {
  try {
    console.log('Create resource request received:', req.body);
    
    // Check if user is authenticated
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        code: 'NO_TOKEN',
        message: 'User not authenticated'
      });
    }
    
    const {
      title,
      description,
      type,
      subject,
      url,
      fileType,
      author,
      year,
      rating,
      tags,
      topics,
      difficulty,
      estimatedTime,
      companySpecific,
      prerequisites,
      learningObjectives
    } = req.body;

    console.log('Parsed data:', {
      title,
      description,
      type,
      subject,
      url,
      author,
      year,
      rating,
      tags,
      topics,
      difficulty,
      estimatedTime,
      companySpecific,
      prerequisites,
      learningObjectives,
      userId: req.user.id
    });

    const resource = new Resource({
      title: title || '',
      description: description || '',
      type: type || '',
      subject: subject || '',
      url: url || '',
      fileType: url ? 'link' : (fileType || 'other'),
      author: author || '',
      year: year ? parseInt(year) : null,
      rating: rating ? parseInt(rating) : 0,
      tags: tags ? tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
      topics: topics || [],
      difficulty: difficulty || 'beginner',
      estimatedTime: estimatedTime || '',
      companySpecific: companySpecific ? companySpecific.split(',').map(company => company.trim()).filter(company => company) : [],
      prerequisites: prerequisites ? prerequisites.split(',').map(prereq => prereq.trim()).filter(prereq => prereq) : [],
      learningObjectives: learningObjectives ? learningObjectives.split(',').map(obj => obj.trim()).filter(obj => obj) : [],
      addedBy: req.user.id
    });

    console.log('Resource object created:', resource);

    await resource.save();

    console.log('Resource saved successfully:', resource);

    res.status(201).json({
      success: true,
      resource
    });
  } catch (error) {
    console.error('Create resource error details:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Upload resource with file
router.post('/upload', auth, uploadResourceFile, async (req, res) => {
  try {
    console.log('Upload request received:', req.body);
    console.log('File info:', req.file);
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const {
      title,
      description,
      type,
      subject,
      author,
      year,
      rating,
      tags,
      topics,
      difficulty,
      estimatedTime,
      companySpecific,
      prerequisites,
      learningObjectives
    } = req.body;

    // Determine file type from MIME type
    const fileTypeMap = {
      'application/pdf': 'pdf',
      'application/msword': 'docx',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/vnd.ms-powerpoint': 'pptx',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
      'application/vnd.ms-excel': 'xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'image/jpeg': 'image',
      'image/png': 'image',
      'image/gif': 'image',
      'image/webp': 'image',
      'application/zip': 'zip',
      'application/x-rar-compressed': 'zip',
      'application/x-7z-compressed': 'zip',
      'text/plain': 'other',
      'text/csv': 'other'
    };

    const fileType = fileTypeMap[req.file.mimetype] || 'other';

    const resource = new Resource({
      title,
      description,
      type,
      subject,
      fileType,
      fileName: req.file.originalname,
      filePath: req.file.filename,
      fileSize: req.file.size,
      fileMimeType: req.file.mimetype,
      url: `/uploads/resources/${req.file.filename}`,
      author,
      year,
      rating,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      topics: topics || [],
      difficulty,
      estimatedTime,
      companySpecific: companySpecific ? companySpecific.split(',').map(company => company.trim()) : [],
      prerequisites: prerequisites ? prerequisites.split(',').map(prereq => prereq.trim()) : [],
      learningObjectives: learningObjectives ? learningObjectives.split(',').map(obj => obj.trim()) : [],
      addedBy: req.user.id
    });

    await resource.save();

    console.log('Resource saved successfully:', resource);

    res.status(201).json({
      success: true,
      resource
    });
  } catch (error) {
    console.error('Upload error details:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Upload multiple files
router.post('/upload-multiple', auth, uploadMultipleFiles, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const resources = [];
    const {
      title,
      description,
      type,
      subject,
      author,
      year,
      rating,
      tags,
      topics,
      difficulty,
      estimatedTime,
      companySpecific,
      prerequisites,
      learningObjectives
    } = req.body;

    // Determine file type from MIME type
    const fileTypeMap = {
      'application/pdf': 'pdf',
      'application/msword': 'docx',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/vnd.ms-powerpoint': 'pptx',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
      'application/vnd.ms-excel': 'xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'image/jpeg': 'image',
      'image/png': 'image',
      'image/gif': 'image',
      'image/webp': 'image',
      'application/zip': 'zip',
      'application/x-rar-compressed': 'zip',
      'application/x-7z-compressed': 'zip',
      'text/plain': 'other',
      'text/csv': 'other'
    };

    for (const file of req.files) {
      const fileType = fileTypeMap[file.mimetype] || 'other';

      const resource = new Resource({
        title: `${title} - ${file.originalname}`,
        description,
        type,
        subject,
        fileType,
        fileName: file.originalname,
        filePath: file.filename,
        fileSize: file.size,
        fileMimeType: file.mimetype,
        url: `/uploads/resources/${file.filename}`,
        author,
        year,
        rating,
        tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
        topics: topics || [],
        difficulty,
        estimatedTime,
        companySpecific: companySpecific ? companySpecific.split(',').map(company => company.trim()) : [],
        prerequisites: prerequisites ? prerequisites.split(',').map(prereq => prereq.trim()) : [],
        learningObjectives: learningObjectives ? learningObjectives.split(',').map(obj => obj.trim()) : [],
        addedBy: req.user.id
      });

      await resource.save();
      resources.push(resource);
    }

    res.status(201).json({
      success: true,
      resources
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Download resource file
router.get('/download/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Handle file downloads
    if (resource.fileType && resource.fileType !== 'link' && resource.filePath) {
      const filePath = path.join(__dirname, '../uploads/resources', resource.filePath);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          message: 'File not found'
        });
      }

      // Increment download count
      resource.downloads += 1;
      await resource.save();

      res.download(filePath, resource.fileName);
    } 
    // Handle link resources - redirect to URL
    else if (resource.url) {
      // Increment download count
      resource.downloads += 1;
      await resource.save();
      
      res.json({
        success: true,
        message: 'Redirecting to resource URL',
        url: resource.url
      });
    } 
    // No file or URL available
    else {
      return res.status(400).json({
        success: false,
        message: 'No file or URL available for this resource'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update resource
router.put('/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Check if user owns this resource
    if (resource.addedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own resources'
      });
    }

    const {
      title,
      description,
      type,
      subject,
      url,
      author,
      year,
      rating,
      tags,
      topics
    } = req.body;

    if (title !== undefined) resource.title = title;
    if (description !== undefined) resource.description = description;
    if (type !== undefined) resource.type = type;
    if (subject !== undefined) resource.subject = subject;
    if (url !== undefined) resource.url = url;
    if (author !== undefined) resource.author = author;
    if (year !== undefined) resource.year = year;
    if (rating !== undefined) resource.rating = Number(rating);
    if (tags !== undefined) resource.tags = typeof tags === 'string' ? tags.split(',').map(tag => tag.trim()) : tags;
    if (topics !== undefined) resource.topics = topics;

    await resource.save();

    res.json({
      success: true,
      resource
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete resource (with ownership check and file cleanup)
router.delete('/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Check if user owns the resource or is admin
    if (resource.addedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own resources'
      });
    }

    // If it's a file resource, delete the physical file
    if (resource.fileType && resource.fileType !== 'link' && resource.filePath) {
      const filePath = path.join(__dirname, '../uploads/resources', resource.filePath);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('Physical file deleted:', filePath);
      }
    }

    // Delete the resource from database
    await Resource.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Resource deleted successfully'
    });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
