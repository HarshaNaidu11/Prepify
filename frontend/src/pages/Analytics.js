import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import {
  AcademicCapIcon,
  CalendarIcon,
  FireIcon,
  TrophyIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';
import {
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area
} from 'recharts';

const Analytics = () => {
  const { user } = useAuth();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [progressData, setProgressData] = useState([]);
  const [timeframe, setTimeframe] = useState('30');
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    fetchAnalyticsData();
    fetchProgressData();
    fetchRecommendations();
  }, [timeframe]);

  const fetchAnalyticsData = async () => {
    try {
      const response = await api.get('/api/analytics/dashboard');
      setAnalyticsData(response.data.dashboard);
    } catch {
      toast.error('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const fetchProgressData = useCallback(async () => {
    try {
      const response = await api.get(`/api/analytics/progress?timeframe=${timeframe}`);
      setProgressData(response.data.progress || []);
    } catch {
      toast.error('Failed to fetch progress data');
    }
  }, [timeframe]);

  const fetchRecommendations = async () => {
    try {
      const response = await api.get('/api/analytics/recommendations');
      setRecommendations(response.data.recommendations || []);
    } catch {
      toast.error('Failed to fetch recommendations');
    }
  };

  if (loading) {
    return <div className="text-center mt-10">Loading...</div>;
  }

  if (!analyticsData) {
    return <div className="text-center mt-10">Failed to load analytics data</div>;
  }

  const difficultyData = [
    { name: 'Easy', value: analyticsData?.problems?.difficulty?.easy || 0, color: '#10b981' },
    { name: 'Medium', value: analyticsData?.problems?.difficulty?.medium || 0, color: '#f59e0b' },
    { name: 'Hard', value: analyticsData?.problems?.difficulty?.hard || 0, color: '#ef4444' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">

        {/* Header */}
        <h1 className="text-3xl font-bold mb-6">Analytics Dashboard</h1>

        {/* Timeframe */}
        <select
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value)}
          className="mb-6 border p-2 rounded"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

          <div className="bg-white p-4 shadow rounded">
            <p>Total Problems</p>
            <h2 className="text-xl font-bold">{analyticsData?.problems?.total || 0}</h2>
          </div>

          <div className="bg-white p-4 shadow rounded">
            <p>Current Streak</p>
            <h2 className="text-xl font-bold">{analyticsData?.user?.streak || 0}</h2>
          </div>

          <div className="bg-white p-4 shadow rounded">
            <p>Level</p>
            <h2 className="text-xl font-bold">{analyticsData?.user?.level || 1}</h2>
          </div>

          <div className="bg-white p-4 shadow rounded">
            <p>Active Goals</p>
            <h2 className="text-xl font-bold">{analyticsData?.goals?.active || 0}</h2>
          </div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6">

          {/* Area Chart */}
          <div className="bg-white p-4 shadow rounded">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#6366f1" fill="#6366f1" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="bg-white p-4 shadow rounded">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={difficultyData} dataKey="value" label>
                  {difficultyData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="bg-white p-6 mt-8 shadow rounded">
            <h3 className="mb-4 font-semibold">Recommendations</h3>

            {recommendations.map((rec, index) => (
              <div key={index} className="mb-4 border-b pb-3">

                <h4 className="font-medium">{rec.title}</h4>
                <p className="text-sm text-gray-600">{rec.description}</p>

                {/* FIXED PRIORITY BADGE */}
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                        rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {rec.priority}
                      </span>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
};

export default Analytics;