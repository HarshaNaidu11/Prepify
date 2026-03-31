const express = require('express');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const protect = require('../middleware/auth');
const emailService = require('../services/emailService');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

const buildUserPayload = (user) => ({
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
  authProvider: user.authProvider
});

router.post('/signup', async (req, res) => {
  try {
    const { name, password, college, branch } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      college,
      branch
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully. Please login to continue.',
      user: buildUserPayload(user)
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during signup'
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        code: 'DB_UNAVAILABLE',
        message: 'Database is reconnecting. Please try again in a few seconds.'
      });
    }

    const rawEmail = req.body.email;
    const password = req.body.password;
    const email = rawEmail?.trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials'
      });
    }

    if (!user.password && user.authProvider === 'google') {
      return res.status(400).json({
        success: false,
        code: 'USE_GOOGLE_LOGIN',
        message: 'This account uses Google sign-in. Continue with Google to log in.'
      });
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials'
      });
    }

    // Migrate older plain-text passwords to bcrypt on successful login.
    if (user.password && !/^\$2[aby]\$\d{2}\$/.test(user.password)) {
      user.password = password;
    }

    await user.updateStreak();
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: buildUserPayload(user)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

router.post('/google', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        code: 'DB_UNAVAILABLE',
        message: 'Database is reconnecting. Please try again in a few seconds.'
      });
    }

    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google credential is required'
      });
    }

    const tokenInfoResponse = await axios.get('https://oauth2.googleapis.com/tokeninfo', {
      params: { id_token: credential }
    });

    const tokenInfo = tokenInfoResponse.data;
    const configuredClientId = process.env.GOOGLE_CLIENT_ID;

    if (configuredClientId && tokenInfo.aud !== configuredClientId) {
      return res.status(401).json({
        success: false,
        code: 'GOOGLE_AUDIENCE_MISMATCH',
        message: 'Google sign-in is not configured for this application.'
      });
    }

    if (!tokenInfo.email || tokenInfo.email_verified !== 'true') {
      return res.status(400).json({
        success: false,
        code: 'GOOGLE_EMAIL_UNVERIFIED',
        message: 'Google account email is not verified.'
      });
    }

    let user = await User.findOne({
      $or: [{ googleId: tokenInfo.sub }, { email: tokenInfo.email.toLowerCase() }]
    });

    const isNewUser = !user;

    if (!user) {
      user = new User({
        name: tokenInfo.name || tokenInfo.email.split('@')[0],
        email: tokenInfo.email.toLowerCase(),
        googleId: tokenInfo.sub,
        authProvider: 'google',
        avatar: tokenInfo.picture || '',
        isEmailVerified: true
      });
    } else {
      user.googleId = user.googleId || tokenInfo.sub;
      user.avatar = tokenInfo.picture || user.avatar;
      user.isEmailVerified = true;
    }

    await user.updateStreak();
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      isNewUser,
      user: buildUserPayload(user)
    });
  } catch (error) {
    console.error('Google auth error:', error.response?.data || error.message || error);

    if (error.response?.status === 400) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_GOOGLE_TOKEN',
        message: 'Google sign-in token is invalid or expired.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Google sign-in failed'
    });
  }
});

router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      success: true,
      user: buildUserPayload(user)
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.put('/profile', protect, async (req, res) => {
  try {
    const allowedFields = [
      'name', 'college', 'branch', 'targetCompanies', 'skills',
      'skillLevel', 'preparationStage', 'githubProfile', 'linkedinProfile',
      'preferences'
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
      user: buildUserPayload(user)
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during profile update'
    });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const resetToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    user.passwordResetToken = resetToken;
    user.passwordResetExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // Generate reset URL
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/reset-password?token=${resetToken}`;
    
    console.log('Password reset link:', resetUrl);
    
    // Send email
    const emailSent = await emailService.sendPasswordResetEmail(email, resetUrl);
    
    if (emailSent) {
      res.json({
        success: true,
        message: 'Password reset instructions sent to your email'
      });
    } else {
      // Email failed but token was generated, so still return success
      // but include the reset URL for development/fallback
      res.json({
        success: true,
        message: 'Password reset instructions sent to your email',
        // Include reset URL as fallback for development
        ...(process.env.NODE_ENV === 'development' && { 
          resetUrl,
          note: 'Email service not configured. Use the link above for testing.'
        })
      });
    }
    
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.put('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({
      _id: decoded.id,
      passwordResetToken: token,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
