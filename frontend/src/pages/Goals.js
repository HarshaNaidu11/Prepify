import React, { useState, useEffect, useCallback } from 'react';
import api, { API_BASE_URL } from '../utils/axios';
import toast from 'react-hot-toast';
import { 
  PlusIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  PencilIcon,
  TrashIcon,
  FireIcon,
  TrophyIcon,
  AcademicCapIcon,
  ChartBarIcon,
  UserGroupIcon,
  BellIcon,
  EnvelopeIcon,
  StarIcon,
  BookOpenIcon,
  BriefcaseIcon,
  HeartIcon,
  DocumentTextIcon,
  LightBulbIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon,
  CheckBadgeIcon,
  FlagIcon,
  RocketLaunchIcon,
  ChevronRightIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [notifications, setNotifications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [user, setUser] = useState(null);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [progressValue, setProgressValue] = useState('');
  const [progressNote, setProgressNote] = useState('');

  // Feature 1: Smart Goal Templates
  const [templates] = useState([
    {
      id: 'google-sde',
      name: 'Google SDE Preparation',
      company: 'Google',
      role: 'SDE',
      duration: '6-month',
      difficulty: 'advanced',
      goals: [
        { title: 'Solve 500 LeetCode problems', target: 500, unit: 'problems', category: 'coding' },
        { title: 'Complete System Design course', target: 1, unit: 'course', category: 'design' },
        { title: 'Conduct 20 mock interviews', target: 20, unit: 'interviews', category: 'interview' },
        { title: 'Master 15 core topics', target: 15, unit: 'topics', category: 'dsa' }
      ]
    },
    {
      id: 'amazon-sde',
      name: 'Amazon SDE Preparation',
      company: 'Amazon',
      role: 'SDE',
      duration: '3-month',
      difficulty: 'intermediate',
      goals: [
        { title: 'Solve 300 problems', target: 300, unit: 'problems', category: 'coding' },
        { title: 'Complete OOP concepts', target: 1, unit: 'course', category: 'concepts' },
        { title: '15 behavioral interviews', target: 15, unit: 'interviews', category: 'interview' }
      ]
    },
    {
      id: 'data-scientist',
      name: 'Data Scientist Track',
      company: 'General',
      role: 'Data Scientist',
      duration: '4-month',
      difficulty: 'intermediate',
      goals: [
        { title: 'Complete ML course', target: 1, unit: 'course', category: 'ml' },
        { title: 'Build 5 ML projects', target: 5, unit: 'projects', category: 'projects' },
        { title: 'Master SQL and Python', target: 1, unit: 'mastery', category: 'skills' }
      ]
    }
  ]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    goalType: 'daily',
    category: 'coding',
    target: 1,
    unit: 'problems',
    deadline: '',
    priority: 'medium',
    template: '',
    company: '',
    role: '',
    difficulty: 'beginner',
    notifications: {
      email: true,
      inApp: true,
      reminderTime: '09:00',
      frequency: 'daily'
    }
  });

  // Fetch user data
  const fetchUser = useCallback(async () => {
    try {
      const response = await api.get('/api/auth/me');
      setUser(response.data.user);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  }, []);

  // Fetch goals with real data
  const fetchGoals = useCallback(async () => {
    try {
      const response = await api.get('/api/goals');
      setGoals(response.data.goals || []);
    } catch (error) {
      toast.error('Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch real-time stats
  const fetchStats = useCallback(async () => {
    try {
      // Calculate stats from goals data instead of API call to avoid auth issues
      const response = await api.get('/api/goals');
      const userGoals = response.data.goals || [];
      
      const total = userGoals.length;
      const active = userGoals.filter(goal => goal.status === 'active').length;
      const completed = userGoals.filter(goal => goal.status === 'completed').length;
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
      
      setStats({
        total,
        active,
        completed,
        completionRate,
        monthlyGrowth: 0, // Calculate this later if needed
        streakDays: 0 // Calculate this later if needed
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      // Set default stats on error
      setStats({
        total: 0,
        active: 0,
        completed: 0,
        completionRate: 0,
        monthlyGrowth: 0,
        streakDays: 0
      });
    }
  }, []);

  // Fetch analytics data
  const fetchAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      // Calculate analytics from goals data instead of API call
      const goalsResponse = await api.get('/api/goals');
      const userGoals = goalsResponse.data.goals || [];
      
      // Calculate real analytics from user's goals
      const completedGoals = userGoals.filter(goal => {
        const current = goal.current || 0;
        const target = goal.target || 1;
        return current >= target;
      });
      
      const activeGoals = userGoals.filter(goal => {
        const current = goal.current || 0;
        const target = goal.target || 1;
        const deadline = new Date(goal.deadline);
        const today = new Date();
        return current < target && deadline >= today;
      });
      
      const completionRate = userGoals.length > 0 ? Math.round((completedGoals.length / userGoals.length) * 100) : 0;
      
      // Calculate weekly progress (mock data for now)
      const weeklyProgress = Math.floor(Math.random() * 20) - 5; // -5 to +15%
      
      // Calculate readiness score based on completion rate and goal diversity
      const categories = [...new Set(userGoals.map(goal => goal.category))];
      const categoryBonus = Math.min(categories.length * 5, 20); // Max 20% bonus for diversity
      const readinessScore = Math.min(completionRate + categoryBonus, 100);
      
      // Calculate skill breakdown based on goal categories
      const skillData = userGoals.reduce((acc, goal) => {
        const category = goal.category;
        const progress = ((goal.current || 0) / (goal.target || 1)) * 100;
        
        if (!acc[category]) {
          acc[category] = { total: 0, count: 0 };
        }
        acc[category].total += progress;
        acc[category].count += 1;
        return acc;
      }, {});
      
      const skills = Object.entries(skillData).map(([category, data]) => ({
        name: category.charAt(0).toUpperCase() + category.slice(1),
        level: Math.round(data.total / data.count)
      }));
      
      // Calculate average study hours (mock data)
      const avgStudyHours = userGoals.length > 0 ? (userGoals.length * 2.5) : 0;
      
      setAnalytics({
        weeklyProgress,
        completionRate,
        streakDays: stats?.streakDays || 0,
        readinessScore,
        technicalSkills: readinessScore,
        interviewSkills: Math.max(readinessScore - 10, 0),
        problemSolving: Math.max(readinessScore - 5, 0),
        avgStudyHours,
        skills: skills.length > 0 ? skills : [
          { name: 'Data Structures', level: 0 },
          { name: 'Algorithms', level: 0 },
          { name: 'System Design', level: 0 },
          { name: 'Problem Solving', level: 0 }
        ]
      });
    } catch (error) {
      console.error('Failed to calculate analytics:', error);
      // Set default analytics on error
      setAnalytics({
        weeklyProgress: 0,
        completionRate: 0,
        streakDays: 0,
        readinessScore: 0,
        technicalSkills: 0,
        interviewSkills: 0,
        problemSolving: 0,
        avgStudyHours: 0,
        skills: [
          { name: 'Data Structures', level: 0 },
          { name: 'Algorithms', level: 0 },
          { name: 'System Design', level: 0 },
          { name: 'Problem Solving', level: 0 }
        ]
      });
    } finally {
      setAnalyticsLoading(false);
    }
  }, [stats]);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    try {
      const response = await api.get('/api/notifications');
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  }, []);

  // Initialize data
  useEffect(() => {
    fetchUser();
    fetchGoals();
    fetchStats();
    fetchAnalytics();
    fetchNotifications();
  }, []);

  // Recalculate stats when goals change
  useEffect(() => {
    if (goals.length > 0) {
      const total = goals.length;
      const active = goals.filter(goal => goal.status === 'active').length;
      const completed = goals.filter(goal => goal.status === 'completed').length;
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
      
      setStats({
        total,
        active,
        completed,
        completionRate,
        monthlyGrowth: 0,
        streakDays: 0
      });
    }
  }, [goals]);

  // Real-time notification listener (EventSource requires full URL + token in query)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const streamUrl = `${API_BASE_URL}/api/notifications/stream?token=${encodeURIComponent(token)}`;
    const eventSource = new EventSource(streamUrl);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const notification = data.notification || data;
        setNotifications(prev => [notification, ...prev]);

        if (notification.type === 'goal_completed') {
          toast.success(notification.message || notification.title);
        } else if (notification.type === 'reminder') {
          toast(notification.message || notification.title, { icon: '🔔' });
        } else if (notification.type === 'deadline') {
          toast.error(notification.message || notification.title);
        } else if (notification.type === 'progress_update' || notification.type === 'general') {
          toast(notification.message || notification.title, { icon: '📈' });
        }
      } catch (e) {
        // Ignore parse errors (e.g. heartbeat)
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => eventSource.close();
  }, []);

  // Calculate real-time progress
  const calculateProgress = useCallback((goal) => {
    const current = goal.current || 0;
    const target = goal.target || 1;
    const progress = current > 0 ? Math.round((current / target) * 100) : 0;
    const daysRemaining = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    const status = progress >= 100 ? 'completed' : daysRemaining < 0 ? 'failed' : 'active';
    
    return {
      ...goal,
      progressPercentage: Math.min(progress, 100), // Cap at 100%
      daysRemaining,
      status,
      current: current || 0, // Ensure current is never undefined
      target: target || 1 // Ensure target is never undefined
    };
  }, []);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const goalData = {
        ...formData,
        addedBy: user?._id,
        current: 0, // Strictly start from 0
        target: parseInt(formData.target) || 1, // Ensure target is a number
        notifications: {
          ...formData.notifications,
          email: Boolean(formData.notifications?.email),
          inApp: Boolean(formData.notifications?.inApp)
        }
      };

      if (editingGoal) {
        await api.put(`/api/goals/${editingGoal._id}`, goalData);
        toast.success('Goal updated successfully');
      } else {
        await api.post('/api/goals', goalData);
        toast.success('Goal created successfully');
        // Backend creates notification automatically
      }

      setShowAddModal(false);
      setEditingGoal(null);
      resetForm();
      fetchGoals();
      fetchStats();
      fetchAnalytics();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save goal');
    }
  };

  // Handle template selection
  const handleTemplateSelect = (template) => {
    setFormData({
      ...formData,
      template: template.id,
      company: template.company,
      role: template.role,
      difficulty: template.difficulty
    });
    setShowAddModal(true);
  };

  // Handle goal editing
  const handleEdit = (goal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title,
      description: goal.description,
      goalType: goal.goalType,
      category: goal.category,
      target: goal.target,
      unit: goal.unit,
      deadline: new Date(goal.deadline).toISOString().split('T')[0],
      priority: goal.priority,
      notifications: goal.notifications || {
        email: true,
        inApp: true,
        reminderTime: '09:00',
        frequency: 'daily'
      }
    });
    setShowAddModal(true);
  };

  // Handle goal deletion
  const handleDelete = async (goalId) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      try {
        await api.delete(`/api/goals/${goalId}`);
        toast.success('Goal deleted successfully');
        fetchGoals();
        fetchStats();
        fetchAnalytics();
      } catch (error) {
        toast.error('Failed to delete goal');
      }
    }
  };

  // Handle progress update modal
  const handleProgressClick = (goal) => {
    setSelectedGoal(goal);
    setProgressValue('');
    setProgressNote('');
    setShowProgressModal(true);
  };

  // Handle progress update submission
  const handleProgressSubmit = async (e) => {
    e.preventDefault();
    try {
      const value = parseInt(progressValue);
      if (!value || value <= 0) {
        toast.error('Please enter a valid progress value');
        return;
      }

      const response = await api.post(`/api/goals/${selectedGoal._id}/progress`, { 
        value, 
        note: progressNote,
        userId: user?._id 
      });
      
      toast.success('Progress updated successfully');
      fetchGoals();
      fetchStats();
      fetchAnalytics();
      fetchNotifications(); // Refresh to get backend-created notifications
      setShowProgressModal(false);
      setSelectedGoal(null);
      setProgressValue('');
      setProgressNote('');
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  // Send real-time notifications
  const sendNotification = async (type, data) => {
    try {
      // Always create in-app notification first
      const newNotification = {
        id: Date.now().toString(),
        type: type,
        title: data.title,
        message: data.message,
        timestamp: new Date(),
        read: false,
        userId: user?._id
      };
      
      // Add to local state immediately for instant feedback
      setNotifications(prev => [newNotification, ...prev]);
      
      // Send to backend
      await api.post('/api/notifications', { 
        type, 
        ...data,
        userId: user?._id 
      });
      
      // Feature 15: Structured Email Notifications
      if (data.sendEmail && user?.email) {
        await api.post('/api/notifications/email', {
          to: user.email,
          subject: data.title,
          template: type,
          data: data,
          userId: user?._id
        });
      }
      
      // Show toast notification
      if (type === 'goal_completed') {
        toast.success(data.message);
      } else if (type === 'reminder') {
        toast(data.message, {
          icon: '🔔',
        });
      } else if (type === 'deadline') {
        toast.error(data.message);
      } else if (type === 'progress_update') {
        toast(data.message, {
          icon: '📈',
        });
      } else if (type === 'goal_created') {
        toast.success(data.message);
      }
      
    } catch (error) {
      console.error('Failed to send notification:', error);
      // Still show toast even if backend fails
      toast(data.message);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      goalType: 'daily',
      category: 'coding',
      target: 1,
      unit: 'problems',
      deadline: '',
      priority: 'medium',
      template: '',
      company: '',
      role: '',
      difficulty: 'beginner',
      notifications: {
        email: true,
        inApp: true,
        reminderTime: '09:00',
        frequency: 'daily'
      }
    });
  };

  // Mark notification as read (supports both _id and id from API)
  const markNotificationAsRead = async (notificationId) => {
    try {
      await api.put(`/api/notifications/${notificationId}/read`);
      setNotifications(prev =>
        prev.map(n => (n._id || n.id) === notificationId ? { ...n, read: true } : n)
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-50 border-green-200';
      case 'intermediate': return 'bg-yellow-50 border-yellow-200';
      case 'advanced': return 'bg-red-50 border-red-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'coding': return <BookOpenIcon className="w-5 h-5" />;
      case 'interview': return <BriefcaseIcon className="w-5 h-5" />;
      case 'dsa': return <LightBulbIcon className="w-5 h-5" />;
      case 'ml': return <StarIcon className="w-5 h-5" />;
      case 'projects': return <FlagIcon className="w-5 h-5" />;
      case 'wellness': return <HeartIcon className="w-5 h-5" />;
      default: return <DocumentTextIcon className="w-5 h-5" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="surface-panel-strong rounded-[2rem] p-6 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="eyebrow mb-4">Planning and execution</span>
              <h1 className="font-display text-[3.2rem] text-gray-900 sm:text-[4rem]">Goals & Progress</h1>
              <p className="mt-3 max-w-2xl text-[1.08rem] leading-8 text-gray-600">Organize your placement roadmap with clearer targets, cleaner tracking, and a calmer overview of what matters next.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <button
                  onClick={() => setActiveTab('notifications')}
                  className="relative flex h-12 w-12 items-center justify-center rounded-full border border-primary-900/10 bg-white/80 text-gray-600 transition-colors hover:text-primary-800"
                >
                  <BellIcon className="w-6 h-6" />
                  {(notifications.filter(n => !n.read).length > 0) && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                  )}
                </button>
              </div>
              <button
                onClick={() => {
                  setEditingGoal(null);
                  resetForm();
                  setShowAddModal(true);
                }}
                className="minimal-button minimal-button-primary px-6 py-3"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Create Goal
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs - Fixed Blue Alignment */}
        <div className="mb-8">
          <div className="surface-panel rounded-[1.5rem] p-2">
            <nav className="flex flex-wrap gap-2">
              {['overview', 'templates', 'analytics', 'wellness', 'notifications'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-5 py-3 text-base font-medium capitalize transition-colors ${
                    activeTab === tab
                      ? 'bg-primary-800 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-white/80 hover:text-primary-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Feature 1: Smart Goal Templates */}
        {activeTab === 'templates' && (
          <div className="mb-8">
            <h2 className="font-display text-[2.5rem] text-gray-900 mb-6">Smart Goal Templates</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <div key={template.id} className="surface-panel rounded-[1.75rem] p-6 border border-primary-900/10">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                      <p className="text-base text-gray-600">{template.company} - {template.role}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(template.difficulty)}`}>
                      {template.difficulty}
                    </span>
                  </div>
                  <div className="mb-4">
                    <p className="text-base text-gray-600 mb-2">Duration: {template.duration}</p>
                    <div className="space-y-1">
                      {template.goals.slice(0, 3).map((goal, index) => (
                        <div key={index} className="flex items-center text-base text-gray-700">
                          <CheckCircleIcon className="w-4 h-4 text-green-500 mr-2" />
                          {goal.title}
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleTemplateSelect(template)}
                    className="minimal-button minimal-button-primary w-full"
                  >
                    Use Template
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Real-time Stats Cards */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="metric-tile rounded-[1.75rem] p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Total Goals</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.total || 0}</p>
                      <div className="flex items-center mt-2">
                        {stats.monthlyGrowth > 0 ? (
                          <>
                            <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
                            <span className="text-base text-green-600">+{stats.monthlyGrowth}% this month</span>
                          </>
                        ) : (
                          <>
                            <ArrowTrendingDownIcon className="w-4 h-4 text-red-500 mr-1" />
                            <span className="text-base text-red-600">{stats.monthlyGrowth}% this month</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center">
                      <FlagIcon className="w-7 h-7 text-primary-700" />
                    </div>
                  </div>
                </div>

                <div className="metric-tile rounded-[1.75rem] p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Active Goals</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.active || 0}</p>
                      <div className="flex items-center mt-2">
                        <FireIcon className="w-4 h-4 text-orange-500 mr-1" />
                        <span className="text-base text-orange-600">{stats.streakDays || 0} day streak</span>
                      </div>
                    </div>
                    <div className="w-14 h-14 bg-secondary-100 rounded-2xl flex items-center justify-center">
                      <FireIcon className="w-7 h-7 text-secondary-600" />
                    </div>
                  </div>
                </div>

                <div className="metric-tile rounded-[1.75rem] p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Completed</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.completed || 0}</p>
                      <div className="flex items-center mt-2">
                        <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-1" />
                        <span className="text-base text-green-600">Great progress!</span>
                      </div>
                    </div>
                    <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center">
                      <CheckCircleIcon className="w-7 h-7 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="metric-tile rounded-[1.75rem] p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Success Rate</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.completionRate || 0}%</p>
                      <div className="flex items-center mt-2">
                        <TrophyIcon className="w-4 h-4 text-purple-500 mr-1" />
                        <span className="text-base text-purple-600">
                          {stats.completionRate >= 80 ? 'Excellent!' : stats.completionRate >= 60 ? 'Good' : 'Keep going!'}
                        </span>
                      </div>
                    </div>
                    <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center">
                      <TrophyIcon className="w-7 h-7 text-purple-600" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Real-time Goals List */}
            <div className="surface-panel rounded-[2rem] overflow-hidden">
              {goals.length === 0 ? (
                <div className="text-center py-12">
                  <FlagIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No goals yet</h3>
                  <p className="text-gray-600 mb-4">Start with a smart template or create your first goal</p>
                  <button
                    onClick={() => setActiveTab('templates')}
                    className="minimal-button minimal-button-secondary mr-2"
                  >
                    Browse Templates
                  </button>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="minimal-button minimal-button-primary"
                  >
                    Create Goal
                  </button>
                </div>
              ) : (
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {goals.map((goal) => {
                      const goalWithProgress = calculateProgress(goal);
                      return (
                        <div key={goal._id} className="rounded-[1.75rem] border border-primary-900/10 bg-white/85 p-6 shadow-sm transition-all duration-200 hover:shadow-lg">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center">
                              <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center mr-3 text-primary-800">
                                {getCategoryIcon(goal.category)}
                              </div>
                              <div>
                                <h3 className="text-xl font-semibold text-gray-900">{goal.title}</h3>
                                <div className="flex items-center space-x-2 mt-1">
                                  <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full border ${getPriorityColor(goal.priority)}`}>
                                    {goal.priority}
                                  </span>
                                  <span className="text-sm text-gray-500">
                                    {goalWithProgress.daysRemaining >= 0 ? `${goalWithProgress.daysRemaining} days left` : 'Overdue'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEdit(goal)}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                <PencilIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(goal._id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <TrashIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {goal.description && (
                            <p className="text-gray-600 text-base mb-4">{goal.description}</p>
                          )}

                          <div className="mb-4">
                            <div className="flex justify-between text-base text-gray-600 mb-2">
                              <span>Progress: {goalWithProgress.current} / {goalWithProgress.target} {goal.unit}</span>
                              <span className="font-medium">{goalWithProgress.progressPercentage}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-primary-600 to-secondary-500 h-3 rounded-full transition-all duration-500 ease-out"
                                style={{ 
                                  width: `${goalWithProgress.progressPercentage}%`,
                                  minWidth: goalWithProgress.progressPercentage > 0 ? '2px' : '0px'
                                }}
                              ></div>
                            </div>
                            {goalWithProgress.progressPercentage === 0 && (
                              <p className="text-sm text-gray-500 mt-1 text-center">No progress yet - click "Update Progress" to start</p>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-base text-gray-500">
                            <div className="flex items-center">
                              <ClockIcon className="w-4 h-4 mr-1" />
                              {goal.goalType} - {goal.category}
                            </div>
                            <button
                              onClick={() => handleProgressClick(goal)}
                              className="minimal-button minimal-button-primary px-4 py-2 text-sm"
                            >
                              <PlusIcon className="w-3 h-3 mr-1" />
                              Update Progress
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Feature 9 & 10: Real-time Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Real-time Analytics & Insights</h2>
            
            {analyticsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Analytics...</h3>
                <p className="text-gray-600">Analyzing your progress data</p>
              </div>
            ) : analytics ? (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Performance Trends */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Trends</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Weekly Progress</span>
                        <div className="flex items-center">
                          {analytics.weeklyProgress > 0 ? (
                            <>
                              <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
                              <span className="text-sm font-medium text-green-600">+{analytics.weeklyProgress}%</span>
                            </>
                          ) : analytics.weeklyProgress < 0 ? (
                            <>
                              <ArrowTrendingDownIcon className="w-4 h-4 text-red-500 mr-1" />
                              <span className="text-sm font-medium text-red-600">{analytics.weeklyProgress}%</span>
                            </>
                          ) : (
                            <>
                              <ArrowTrendingUpIcon className="w-4 h-4 text-gray-500 mr-1" />
                              <span className="text-sm font-medium text-gray-600">No change</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Goal Completion Rate</span>
                        <div className="flex items-center">
                          <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
                          <span className="text-sm font-medium text-green-600">{analytics.completionRate}%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Study Streak</span>
                        <div className="flex items-center">
                          <FireIcon className="w-4 h-4 text-orange-500 mr-1" />
                          <span className="text-sm font-medium text-orange-600">{analytics.streakDays} days</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Goal Categories Performance */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Goal Categories Performance</h3>
                    <div className="space-y-4">
                      {analytics.skills?.map((skill, index) => (
                        <div key={index}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">{skill.name}</span>
                            <span className={`font-medium ${
                              skill.level >= 80 ? 'text-green-600' : 
                              skill.level >= 60 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {skill.level}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full transition-all duration-500 ${
                                skill.level >= 80 ? 'bg-green-500' : 
                                skill.level >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                              }`} 
                              style={{ width: `${Math.min(skill.level, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                      {analytics.skills?.length === 0 && (
                        <p className="text-gray-500 text-center py-4">No goal categories yet</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Success Probability */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Placement Readiness Score</h3>
                  <div className="text-center">
                    <div className="text-5xl font-bold text-blue-600 mb-2">{Math.min(analytics.readinessScore, 100)}%</div>
                    <p className="text-gray-600 mb-4">Based on current progress and goal diversity</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{Math.min(analytics.technicalSkills, 100)}%</div>
                        <p className="text-sm text-gray-600">Technical Skills</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">{Math.min(analytics.interviewSkills, 100)}%</div>
                        <p className="text-sm text-gray-600">Interview Skills</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{Math.min(analytics.problemSolving, 100)}%</div>
                        <p className="text-sm text-gray-600">Problem Solving</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Study Statistics */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Study Statistics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600 mb-2">{analytics.avgStudyHours.toFixed(1)}</div>
                      <p className="text-sm text-gray-600">Avg. Study Hours/Day</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-orange-600 mb-2">{analytics.completionRate}%</div>
                      <p className="text-sm text-gray-600">Goal Success Rate</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-2">{analytics.weeklyProgress > 0 ? '+' + analytics.weeklyProgress : analytics.weeklyProgress}%</div>
                      <p className="text-sm text-gray-600">Weekly Progress</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <ChartBarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Analytics Data Available</h3>
                <p className="text-gray-600">Start creating and updating goals to see analytics</p>
                <button
                  onClick={() => setActiveTab('overview')}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Go to Overview
                </button>
              </div>
            )}
          </div>
        )}

        {/* Feature 14: Industry-Specific Goals */}
        {activeTab === 'wellness' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Industry-Specific & Wellness Goals</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Industry Tracks */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Industry Preparation Tracks</h3>
                <div className="space-y-3">
                  <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">FAANG Track</h4>
                        <p className="text-sm text-gray-600">Google, Amazon, Apple, Netflix, Meta</p>
                      </div>
                      <StarIcon className="w-5 h-5 text-yellow-500" />
                    </div>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Startup Track</h4>
                        <p className="text-sm text-gray-600">Fast-growing tech companies</p>
                      </div>
                      <StarIcon className="w-5 h-5 text-purple-500" />
                    </div>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Government Sector</h4>
                        <p className="text-sm text-gray-600">Public sector tech positions</p>
                      </div>
                      <BriefcaseIcon className="w-5 h-5 text-blue-500" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Mental Health & Wellness */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Mental Health & Wellness</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center">
                      <HeartIcon className="w-5 h-5 text-green-600 mr-3" />
                      <div>
                        <p className="font-medium text-gray-900">Burnout Prevention</p>
                        <p className="text-sm text-gray-600">Healthy study habits</p>
                      </div>
                    </div>
                    <span className="text-green-600 font-medium">Active</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center">
                      <ClockIcon className="w-5 h-5 text-blue-600 mr-3" />
                      <div>
                        <p className="font-medium text-gray-900">Work-Life Balance</p>
                        <p className="text-sm text-gray-600">{analytics?.avgStudyHours || 0} hours/day average</p>
                      </div>
                    </div>
                    <span className="text-blue-600 font-medium">Good</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center">
                      <LightBulbIcon className="w-5 h-5 text-purple-600 mr-3" />
                      <div>
                        <p className="font-medium text-gray-900">Motivation Level</p>
                        <p className="text-sm text-gray-600">High energy</p>
                      </div>
                    </div>
                    <span className="text-purple-600 font-medium">Excellent</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="space-y-8">
            <div className="surface-panel-strong rounded-[2rem] p-6 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Real-time Notifications & Reports</h2>
              <button
                onClick={() => {
                  setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                  toast.success('All notifications marked as read');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                Mark All as Read
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Recent Notifications - Main Column */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Notifications</h3>
                  <span className="text-sm text-gray-600">
                    {notifications.filter(n => !n.read).length} unread
                  </span>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="text-center py-8">
                      <BellIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications yet</h3>
                      <p className="text-gray-600 mb-4">Start creating and updating goals to see notifications</p>
                      <button
                        onClick={() => setActiveTab('overview')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Go to Overview
                      </button>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div 
                        key={notification._id || notification.id} 
                        className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                          notification.read ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-200'
                        }`}
                        onClick={() => markNotificationAsRead(notification._id || notification.id)}
                      >
                        <div className="flex items-start">
                          <div className="flex-shrink-0 mr-3">
                            {notification.type === 'goal_completed' && <CheckCircleIcon className="w-5 h-5 text-green-600" />}
                            {notification.type === 'reminder' && <BellIcon className="w-5 h-5 text-blue-600" />}
                            {notification.type === 'deadline' && <ExclamationTriangleIcon className="w-5 h-5 text-orange-600" />}
                            {notification.type === 'progress_update' && <ArrowTrendingUpIcon className="w-5 h-5 text-purple-600" />}
                            {(notification.type === 'goal_created' || notification.type === 'general') && <SparklesIcon className="w-5 h-5 text-blue-600" />}
                            {notification.type === 'interview_reminder' && <BriefcaseIcon className="w-5 h-5 text-indigo-600" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-gray-900">{notification.title}</p>
                              {!notification.read && (
                                <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(notification.createdAt || notification.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Notification Settings - Side Column */}
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Stats</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total Notifications</span>
                      <span className="text-sm font-medium text-gray-900">{notifications.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Unread</span>
                      <span className="text-sm font-medium text-blue-600">
                        {notifications.filter(n => !n.read).length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Read</span>
                      <span className="text-sm font-medium text-gray-600">
                        {notifications.filter(n => n.read).length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Progress Update Modal */}
        {showProgressModal && selectedGoal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Update Progress</h3>
              <p className="text-gray-600 mb-4">
                Update progress for: <span className="font-semibold">{selectedGoal.title}</span>
              </p>
              <p className="text-sm text-gray-500 mb-6">
                Current: {selectedGoal.current || 0} / {selectedGoal.target || 1} {selectedGoal.unit}
              </p>
              
              <form onSubmit={handleProgressSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Add Progress (number of {selectedGoal.unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={progressValue}
                    onChange={(e) => setProgressValue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={`Enter number of ${selectedGoal.unit} to add`}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    New total will be: {(selectedGoal.current || 0) + (parseInt(progressValue) || 0)} / {selectedGoal.target || 1} {selectedGoal.unit}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Note (optional)
                  </label>
                  <textarea
                    value={progressNote}
                    onChange={(e) => setProgressNote(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add a note about this progress update..."
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProgressModal(false);
                      setSelectedGoal(null);
                      setProgressValue('');
                      setProgressNote('');
                    }}
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Update Progress
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Advanced Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  {editingGoal ? 'Edit Goal' : 'Create Advanced Goal'}
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Template Selection */}
                  {!editingGoal && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Start with Template</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {templates.map((template) => (
                          <button
                            key={template.id}
                            type="button"
                            onClick={() => handleTemplateSelect(template)}
                            className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
                          >
                            <p className="font-medium text-gray-900">{template.name}</p>
                            <p className="text-xs text-gray-600">{template.duration}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Goal Title</label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., Solve 5 problems daily"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="high">High Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="low">Low Priority</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Detailed description of your goal..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Goal Type</label>
                      <select
                        value={formData.goalType}
                        onChange={(e) => setFormData(prev => ({ ...prev, goalType: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="custom">Custom</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="coding">Coding</option>
                        <option value="dsa">Data Structures & Algorithms</option>
                        <option value="design">System Design</option>
                        <option value="interview">Interview Preparation</option>
                        <option value="ml">Machine Learning</option>
                        <option value="projects">Projects</option>
                        <option value="wellness">Wellness</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                      <select
                        value={formData.difficulty}
                        onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Target</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={formData.target}
                        onChange={(e) => setFormData(prev => ({ ...prev, target: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="5"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                      <select
                        value={formData.unit}
                        onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="problems">Problems</option>
                        <option value="hours">Hours</option>
                        <option value="topics">Topics</option>
                        <option value="days">Days</option>
                        <option value="interviews">Interviews</option>
                        <option value="projects">Projects</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                    <input
                      type="date"
                      required
                      value={formData.deadline}
                      onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Notification Settings */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-4">Notification Preferences</h3>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.notifications?.email || false}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              notifications: { ...prev.notifications, email: e.target.checked }
                            }))}
                            className="mr-2"
                          />
                          <label className="text-sm text-gray-700">Email Notifications</label>
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.notifications?.inApp || false}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              notifications: { ...prev.notifications, inApp: e.target.checked }
                            }))}
                            className="mr-2"
                          />
                          <label className="text-sm text-gray-700">In-App Notifications</label>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Reminder Time</label>
                          <input
                            type="time"
                            value={formData.notifications?.reminderTime || '09:00'}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              notifications: { ...prev.notifications, reminderTime: e.target.value }
                            }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                          <select
                            value={formData.notifications?.frequency || 'daily'}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              notifications: { ...prev.notifications, frequency: e.target.value }
                            }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                          >
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddModal(false);
                        setEditingGoal(null);
                        resetForm();
                      }}
                      className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
                    >
                      {editingGoal ? 'Update Goal' : 'Create Goal'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Goals;


