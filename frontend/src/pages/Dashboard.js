import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import {
  FireIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DSA_TOPICS = [
  'Arrays', 'Strings', 'Linked List', 'Stacks & Queues', 'Trees', 'BST',
  'Heaps', 'Graphs', 'Dynamic Programming', 'Greedy', 'Backtracking', 'System Design'
];

const toDateOnly = (value) => new Date(value).toISOString().split('T')[0];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('topics');
  const [data, setData] = useState({
    dashboard: null,
    goals: [],
    problemStats: null,
    mcqAttempts: [],
    interviewStats: null,
    resumeAnalysis: null,
    me: null
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const requests = await Promise.allSettled([
        api.get('/api/analytics/dashboard'),
        api.get('/api/goals?limit=200'),
        api.get('/api/problems/stats'),
        api.get('/api/mcq/quizzes/attempts'),
        api.get('/api/interviews/stats'),
        api.get('/api/resume/analysis'),
        api.get('/api/auth/me')
      ]);

      const getData = (idx, fallback) =>
        requests[idx].status === 'fulfilled' ? requests[idx].value.data : fallback;

      setData({
        dashboard: getData(0, null)?.dashboard || null,
        goals: getData(1, { goals: [] })?.goals || [],
        problemStats: getData(2, { stats: null })?.stats || null,
        mcqAttempts: getData(3, { attempts: [] })?.attempts || [],
        interviewStats: getData(4, { stats: null })?.stats || null,
        resumeAnalysis: getData(5, null)?.data || null,
        me: getData(6, null)?.user || null
      });
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const today = toDateOnly(new Date());

  const smartPlan = useMemo(() => {
    const activeGoals = data.goals.filter((goal) => goal.status === 'active');
    const primaryGoal = activeGoals[0];
    if (!primaryGoal) return null;

    const title = (primaryGoal.title || '').toLowerCase();
    const isDsaGoal = title.includes('dsa') || title.includes('leetcode') || title.includes('coding');
    const topics = isDsaGoal ? DSA_TOPICS : ['Core Skills', 'Practice', 'Revision', 'Mock'];
    const start = new Date(primaryGoal.createdAt || new Date());
    const end = new Date(primaryGoal.deadline || new Date(Date.now() + 30 * 86400000));
    const totalDays = Math.max(1, Math.ceil((end - start) / 86400000));
    const dayNumber = Math.min(totalDays, Math.max(1, Math.ceil((new Date() - start) / 86400000)));
    const topicIdx = Math.min(topics.length - 1, Math.floor((dayNumber - 1) / Math.max(1, Math.ceil(totalDays / topics.length))));

    return {
      primaryGoal,
      topics,
      dayNumber,
      totalDays,
      dailyTasks: [
        `Solve 3 ${topics[topicIdx]} problems`,
        `Review 1 concept from ${topics[topicIdx]}`,
        'Do 1 timed practice set',
        'Log progress and mistakes'
      ]
    };
  }, [data.goals]);

  const todayPlan = useMemo(() => {
    const activeGoals = data.goals.filter((goal) => goal.status === 'active');
    return activeGoals
      .map((goal) => {
        const remaining = Math.max(0, (goal.target || 0) - (goal.current || 0));
        return {
          id: goal._id,
          title: goal.title,
          unit: goal.unit,
          remaining,
          dueToday: toDateOnly(goal.deadline) === today
        };
      })
      .filter((goal) => goal.remaining > 0)
      .sort((a, b) => Number(b.dueToday) - Number(a.dueToday));
  }, [data.goals, today]);

  const todayActivityCount = useMemo(() => {
    const weekly = data.dashboard?.weeklyActivity || [];
    const problemEntry = weekly.find((entry) => entry._id === today);
    const problemCount = problemEntry?.count || 0;
    const mcqCount = data.mcqAttempts.filter((attempt) => toDateOnly(attempt.createdAt) === today).length;
    return problemCount + mcqCount;
  }, [data.dashboard, data.mcqAttempts, today]);

  const mcq7Day = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86400000;
    return data.mcqAttempts.filter((attempt) => new Date(attempt.createdAt).getTime() >= weekAgo);
  }, [data.mcqAttempts]);

  const accuracy7 = useMemo(() => {
    if (!mcq7Day.length) return 0;
    return Math.round(mcq7Day.reduce((acc, attempt) => acc + (attempt.score || 0), 0) / mcq7Day.length);
  }, [mcq7Day]);

  const subjectPerf = useMemo(() => {
    const bucket = {};
    data.mcqAttempts.forEach((attempt) => {
      const key = attempt.subject || 'General';
      if (!bucket[key]) {
        bucket[key] = { subject: key, attempts: 0, scoreSum: 0, timePerQSum: 0 };
      }
      bucket[key].attempts += 1;
      bucket[key].scoreSum += attempt.score || 0;
      const timePerQuestion = (attempt.totalQuestions || 1) > 0
        ? (attempt.timeTaken || 0) / (attempt.totalQuestions || 1)
        : 0;
      bucket[key].timePerQSum += timePerQuestion;
    });

    return Object.values(bucket).map((item) => ({
      ...item,
      avgScore: Math.round(item.scoreSum / item.attempts),
      avgTimePerQ: Math.round(item.timePerQSum / item.attempts)
    }));
  }, [data.mcqAttempts]);

  const weakTopics = useMemo(() => {
    const weak = [];
    subjectPerf.forEach((subject) => {
      if (subject.avgScore < 60) weak.push({ topic: subject.subject, reason: 'Low accuracy' });
      else if (subject.avgTimePerQ > 80) weak.push({ topic: subject.subject, reason: 'High avg time' });
    });
    return weak.slice(0, 5);
  }, [subjectPerf]);

  const recommendations = useMemo(() => {
    const list = [];
    weakTopics.forEach((topic) => {
      list.push(`Added 3 ${topic.topic} problems for tomorrow`);
      list.push(`Adjust ${topic.topic} to easier difficulty for 2 days`);
    });
    if (!list.length) list.push("Keep consistency: complete today's plan to maintain momentum");
    return list.slice(0, 4);
  }, [weakTopics]);

  const missedTasks = useMemo(() => {
    const overdue = data.goals.filter((goal) => goal.status === 'active' && new Date(goal.deadline) < new Date());
    return overdue.reduce((acc, goal) => acc + Math.max(0, (goal.target || 0) - (goal.current || 0)), 0);
  }, [data.goals]);

  const redistributedPlan = useMemo(() => {
    if (!missedTasks) return [];
    const perDay = Math.ceil(missedTasks / 3);
    return [1, 2, 3].map((day) => ({ day, tasks: perDay }));
  }, [missedTasks]);

  const streakCurrent = data.me?.streak?.current || 0;
  const streakLongest = data.me?.streak?.longest || 0;
  const streakAtRisk = todayActivityCount === 0 && streakCurrent > 0;
  const streakCanIncrease = todayActivityCount > 0;

  const topicChart = useMemo(() => {
    const mcqTopics = data.dashboard?.mcqTopicStrength || [];
    if (!mcqTopics.length) return [];

    return mcqTopics.slice(0, 8).map((topic) => ({
      topic: topic.subject || 'Unknown',
      strength: topic.avgScore || 0,
      accuracy: topic.accuracy || 0,
      attempts: topic.attempts || 0
    }));
  }, [data.dashboard]);

  const mcqChart = subjectPerf.map((subject) => ({
    subject: subject.subject,
    score: subject.avgScore,
    time: subject.avgTimePerQ
  }));

  const completeQuickTask = async (goalId) => {
    try {
      await api.post(`/api/goals/${goalId}/progress`, { value: 1, note: 'Quick complete from dashboard' });
      toast.success('Task progress updated');
      fetchAll();
    } catch (_error) {
      toast.error('Failed to update progress');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 sm:py-8">
      <div className="max-w-[110rem] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="surface-panel-strong mb-6 rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <span className="eyebrow mb-4">Personal command center</span>
              <h1 className="font-display text-[3.3rem] text-gray-900 sm:text-[4rem]">
                Welcome back, <span className="headline-gradient">{user?.name}</span>
              </h1>
              <p className="mt-3 max-w-2xl text-[1.08rem] leading-8 text-gray-600 sm:text-[1.16rem]">
                Keep your next best action clear across goals, MCQs, interviews, and resume prep without the usual dashboard clutter.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <PulseTile label="Today activity" value={`${todayActivityCount}`} />
              <PulseTile label="Current streak" value={`${streakCurrent}`} />
              <PulseTile label="7d accuracy" value={`${accuracy7}%`} />
              <PulseTile label="Open tasks" value={`${todayPlan.length}`} />
            </div>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          <Card title="Today Plan" value={`${todayPlan.length}`} sub="tasks due/in queue" />
          <Card
            title="Streak"
            value={`${streakCurrent}`}
            sub={streakAtRisk ? 'At risk today' : 'On track'}
            danger={streakAtRisk}
            icon={<FireIcon className="w-5 h-5" />}
          />
          <Card title="Accuracy (7d)" value={`${accuracy7}%`} sub="MCQ + tests" />
          <Card title="Weak Topics" value={`${weakTopics.length}`} sub="needs attention" danger={weakTopics.length > 0} />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-7">
            <div className="surface-panel rounded-[1.75rem] p-5 sm:p-6">
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Smart Plan</h3>
              {smartPlan ? (
                <>
                  <p className="mb-4 text-base text-gray-600">
                    {smartPlan.primaryGoal.title} - Day {smartPlan.dayNumber}/{smartPlan.totalDays}
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-[1.5rem] border border-primary-900/10 bg-white/80 p-4">
                      <p className="mb-2 text-base font-medium text-gray-800">Topic Roadmap</p>
                      <div className="flex flex-wrap gap-2">
                        {smartPlan.topics.map((topic) => (
                          <span key={topic} className="rounded-full bg-primary-50 px-3 py-1.5 text-sm text-primary-800">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-[1.5rem] border border-primary-900/10 bg-white/80 p-4">
                      <p className="mb-2 text-base font-medium text-gray-800">Today's Tasks</p>
                      <ul className="space-y-1 text-base text-gray-700">
                        {smartPlan.dailyTasks.map((task) => (
                          <li key={task}>• {task}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-base text-gray-600">No active goal. Create one in Goals to auto-generate a smart plan.</p>
              )}
            </div>

            <div className="surface-panel rounded-[1.75rem] p-5 sm:p-6">
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Today Execution</h3>
              {todayPlan.length ? (
                <div className="space-y-3">
                  {todayPlan.slice(0, 8).map((task) => (
                    <div key={task.id} className="flex items-center justify-between gap-3 rounded-[1.25rem] border border-primary-900/10 bg-white/80 p-4">
                      <div>
                        <p className="text-base font-medium text-gray-900">{task.title}</p>
                        <p className="text-sm text-gray-500">
                          {task.remaining} {task.unit || 'units'} remaining {task.dueToday ? '(Due today)' : ''}
                        </p>
                      </div>
                      <button
                        onClick={() => completeQuickTask(task.id)}
                        className="minimal-button minimal-button-primary shrink-0 px-4 py-2 text-sm"
                      >
                        Quick Complete +1
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-base text-gray-600">No pending tasks for today.</p>
              )}
            </div>

            <div className="surface-panel rounded-[1.75rem] p-5 sm:p-6">
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Auto Scheduler + Recovery</h3>
              {missedTasks > 0 ? (
                <>
                  <p className="mb-2 text-base text-gray-700">
                    Missed {missedTasks} tasks. Suggested redistribution over next 3 days:
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {redistributedPlan.map((item) => (
                      <div key={item.day} className="rounded-[1.25rem] border border-secondary-300 bg-secondary-50 p-4">
                        <p className="text-base font-medium text-amber-900">Day +{item.day}</p>
                        <p className="text-sm text-amber-700">{item.tasks} extra tasks</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-base text-gray-600">No recovery needed. You are on schedule.</p>
              )}
            </div>
          </div>

          <div className="space-y-6 xl:col-span-5">
            <div className="surface-panel rounded-[1.75rem] p-5 sm:p-6">
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Weakness Detector</h3>
              {weakTopics.length ? (
                <div className="space-y-2">
                  {weakTopics.map((topic) => (
                    <div key={`${topic.topic}-${topic.reason}`} className="flex items-center justify-between rounded-[1.25rem] border border-red-100 bg-white/80 p-3">
                      <span className="text-base text-gray-900">{topic.topic}</span>
                      <span className="rounded-full bg-red-50 px-2 py-1 text-sm text-red-700">{topic.reason}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-base text-gray-600">No major weak topics detected from recent MCQ performance.</p>
              )}
            </div>

            <div className="surface-panel rounded-[1.75rem] p-5 sm:p-6">
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Smart Recommendations</h3>
              <ul className="space-y-2">
                {recommendations.map((recommendation) => (
                  <li key={recommendation} className="flex items-start text-base text-gray-700">
                    <SparklesIcon className="mr-2 mt-0.5 h-4 w-4 text-primary-700" />
                    {recommendation}
                  </li>
                ))}
              </ul>
            </div>

            <div className={`rounded-[1.75rem] p-5 shadow-sm sm:p-6 ${streakAtRisk ? 'border border-red-200 bg-red-50' : streakCanIncrease ? 'border border-primary-200 bg-primary-50' : 'border border-primary-900/10 bg-white/80'}`}>
              <h3 className="mb-2 flex items-center text-lg font-semibold text-gray-900">
                <div className="mr-2 h-2 w-2 rounded-full bg-secondary-500"></div>
                Streak Consistency Engine
              </h3>
              {streakAtRisk ? (
                <div className="space-y-2">
                  <p className="text-base font-medium text-red-700">
                    <ExclamationTriangleIcon className="mr-1 inline h-4 w-4" />
                    Streak at Risk!
                  </p>
                  <p className="text-sm text-red-600">
                    No activity today. Complete any task (MCQ, goal, problem) in the next {2 - Math.floor((Date.now() % 86400000) / 3600000)} hours to keep your {streakCurrent} day streak alive.
                  </p>
                  <div className="mt-2 flex items-center space-x-2">
                    <span className="rounded bg-red-100 px-2 py-1 text-sm text-red-700">Current: {streakCurrent} days</span>
                    <span className="rounded bg-gray-100 px-2 py-1 text-sm text-gray-700">Longest: {streakLongest} days</span>
                  </div>
                </div>
              ) : streakCanIncrease ? (
                <div className="space-y-2">
                  <p className="text-base font-medium text-primary-800">
                    <CheckCircleIcon className="mr-1 inline h-4 w-4" />
                    Great consistency today!
                  </p>
                  <p className="text-sm text-primary-700">
                    You've completed {todayActivityCount} activities today. Your streak is safe and growing!
                  </p>
                  <div className="mt-2 flex items-center space-x-2">
                    <span className="rounded bg-white px-2 py-1 text-sm text-primary-800">Current: {streakCurrent} days</span>
                    <span className="rounded bg-gray-100 px-2 py-1 text-sm text-gray-700">Longest: {streakLongest} days</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-base font-medium text-gray-700">
                    <FireIcon className="mr-1 inline h-4 w-4" />
                    Start your streak today!
                  </p>
                  <p className="text-sm text-gray-600">
                    Complete any task to begin your streak journey. Every activity counts!
                  </p>
                  <div className="mt-2 flex items-center space-x-2">
                    <span className="rounded bg-gray-100 px-2 py-1 text-sm text-gray-700">Current: {streakCurrent} days</span>
                    <span className="rounded bg-gray-100 px-2 py-1 text-sm text-gray-700">Longest: {streakLongest} days</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="surface-panel rounded-[1.75rem] p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap gap-2">
            {['topics', 'mcq', 'interviews', 'resume'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-4 py-2 text-base font-medium transition-colors ${
                  activeTab === tab ? 'bg-primary-800 text-white' : 'border border-primary-900/10 bg-white/80 text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'topics' && (
            <div className="rounded-[1.5rem] border border-primary-900/10 bg-white/80 p-6">
              <h4 className="mb-4 flex items-center text-base font-semibold text-gray-900">
                <div className="mr-2 h-2 w-2 rounded-full bg-primary-500"></div>
                MCQ Topic-wise Strength Map
              </h4>
              {topicChart.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topicChart} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="topic"
                      tick={{ fontSize: 11 }}
                      stroke="#6b7280"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                      label={{ value: 'Average Score (%)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1f2937',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                      formatter={(value, name) => {
                        if (name === 'strength') return [`${value}%`, 'Avg Score'];
                        if (name === 'accuracy') return [`${value}%`, 'Accuracy'];
                        return [value, name];
                      }}
                      labelFormatter={(label) => `Subject: ${label}`}
                    />
                    <Bar dataKey="strength" fill="#467f75" radius={[8, 8, 0, 0]} name="strength" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-64 flex-col items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                  <div className="text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-200">
                      <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium">No MCQ data available</p>
                    <p className="mt-1 text-xs">Take MCQ quizzes to see your topic-wise strength</p>
                  </div>
                </div>
              )}

              {topicChart.length > 0 && (
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {topicChart.slice(0, 6).map((topic) => (
                    <div key={topic.topic} className="rounded-[1.25rem] border border-primary-900/10 bg-white p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-base font-medium text-gray-900">{topic.topic}</span>
                        <span className={`rounded-full px-2 py-1 text-sm ${
                          topic.strength >= 70 ? 'bg-green-100 text-green-700' :
                          topic.strength >= 50 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {topic.strength}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-gray-200">
                        <div
                          className={`h-2 rounded-full ${
                            topic.strength >= 70 ? 'bg-green-500' :
                            topic.strength >= 50 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${topic.strength}%` }}
                        ></div>
                      </div>
                      <div className="mt-1 flex justify-between text-sm text-gray-500">
                        <span>{topic.attempts} attempts</span>
                        <span>{topic.accuracy}% accuracy</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'mcq' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-[1.5rem] border border-primary-900/10 bg-white/80 p-4">
                <h4 className="mb-2 text-base font-semibold text-gray-900">Score by Subject</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={mcqChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="score" fill="#467f75" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="rounded-[1.5rem] border border-primary-900/10 bg-white/80 p-4">
                <h4 className="mb-2 text-base font-semibold text-gray-900">Time per Question (sec)</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={mcqChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="time" fill="#b67c47" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'interviews' && (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <MiniTile title="Total" value={data.interviewStats?.total || 0} />
              <MiniTile title="Scheduled" value={data.interviewStats?.scheduled || 0} />
              <MiniTile title="Selected" value={data.interviewStats?.selected || 0} />
              <MiniTile title="Rejected" value={data.interviewStats?.rejected || 0} />
              <button onClick={() => navigate('/interviews')} className="col-span-2 md:col-span-4 minimal-button minimal-button-primary">
                Open Interview War Room
              </button>
            </div>
          )}

          {activeTab === 'resume' && (
            <div className="space-y-3">
              <MiniStat label="ATS score" value={`${data.resumeAnalysis?.atsAnalysis?.score || 0}`} />
              <MiniStat
                label="Missing skills"
                value={(data.resumeAnalysis?.atsAnalysis?.missingSkills || []).slice(0, 6).join(', ') || 'None detected'}
              />
              <button onClick={() => navigate('/resume')} className="minimal-button minimal-button-primary">
                Open Resume Builder
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Card = ({ title, value, sub, danger, icon }) => (
  <div className={`metric-tile rounded-[1.5rem] p-4 ${danger ? 'border border-red-200' : ''}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className={`mt-1 text-sm ${danger ? 'text-red-600' : 'text-gray-500'}`}>{sub}</p>
      </div>
      {icon ? <div className="text-primary-700">{icon}</div> : null}
    </div>
  </div>
);

const MiniStat = ({ label, value }) => (
  <div className="rounded-[1.25rem] border border-primary-900/10 bg-white/80 p-4">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="mt-1 text-base font-semibold text-gray-900">{value}</p>
  </div>
);

const MiniTile = ({ title, value }) => (
  <div className="rounded-[1.25rem] border border-primary-900/10 bg-white/80 p-4 text-center">
    <p className="text-sm text-gray-500">{title}</p>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
  </div>
);

const PulseTile = ({ label, value }) => (
  <div className="rounded-[1.25rem] border border-primary-900/10 bg-white/80 px-4 py-3 text-left shadow-sm">
    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">{label}</p>
    <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
  </div>
);

export default Dashboard;

