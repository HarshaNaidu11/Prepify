const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/database');

dotenv.config();

connectDB();

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', process.env.FRONTEND_URL].filter(Boolean),
  credentials: true,
  exposedHeaders: ['Content-Disposition', 'Content-Type']
}));

const isDevelopment = process.env.NODE_ENV !== 'production';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDevelopment ? 1000 : 300,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    return (
      req.path === '/api/health' ||
      req.path.includes('/api/youtube') ||
      req.path.includes('/api/notifications/stream')
    );
  }
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

const authRoutes = require('./routes/auth');
const problemRoutes = require('./routes/problems');
const goalRoutes = require('./routes/goals');
const interviewRoutes = require('./routes/interviews');
const analyticsRoutes = require('./routes/analytics');
const profileRoutes = require('./routes/profile');
const companyRoutes = require('./routes/companies');
const topicRoutes = require('./routes/topics');
const resourceRoutes = require('./routes/resources');
const mcqRoutes = require('./routes/mcq');
const resumeRoutes = require('./routes/resume');
const youtubeRoutes = require('./routes/youtube');
const notificationRoutes = require('./routes/notifications');

app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/mcq', mcqRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'PrepTrack API is running',
    timestamp: new Date().toISOString()
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
