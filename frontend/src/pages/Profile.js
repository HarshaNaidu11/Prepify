import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { 
  AcademicCapIcon,
  TrophyIcon,
  StarIcon,
  FireIcon,
  PencilIcon,
  LinkIcon
} from '@heroicons/react/24/outline';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    college: '',
    branch: '',
    targetCompanies: [],
    skills: [],
    skillLevel: 'beginner',
    preparationStage: 'just started',
    githubProfile: '',
    linkedinProfile: ''
  });

  // Calculate profile completion percentage
  const calculateProfileCompletion = (profile) => {
    if (!profile) return 0;
    
    const fields = [
      'name',
      'email', 
      'college',
      'branch',
      'skills',
      'skillLevel',
      'preparationStage',
      'targetCompanies',
      'githubProfile',
      'linkedinProfile'
    ];
    
    let filledFields = 0;
    fields.forEach(field => {
      const value = profile[field];
      if (field === 'skills' || field === 'targetCompanies') {
        if (Array.isArray(value) && value.length > 0) filledFields++;
      } else if (value && value.trim() !== '') {
        filledFields++;
      }
    });
    
    return Math.round((filledFields / fields.length) * 100);
  };

  useEffect(() => {
    if (user) {
      setProfileData(user);
      setFormData({
        name: user.name || '',
        email: user.email || '',
        college: user.college || '',
        branch: user.branch || '',
        targetCompanies: user.targetCompanies || [],
        skills: user.skills || [],
        skillLevel: user.skillLevel || 'beginner',
        preparationStage: user.preparationStage || 'just started',
        githubProfile: user.githubProfile || '',
        linkedinProfile: user.linkedinProfile || ''
      });
    }
    setLoading(false);
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.put('/api/profile', formData);
      updateUser(response.data.profile);
      setProfileData(response.data.profile);
      setEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (field, value) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item);
    setFormData(prev => ({ ...prev, [field]: items }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Failed to load profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-8">
            <div className="flex items-center">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-3xl font-bold text-primary-600 shadow-lg transform hover:scale-105 transition-transform">
                {profileData.name?.charAt(0).toUpperCase()}
              </div>
              <div className="ml-6 text-white">
                <h1 className="text-3xl font-bold">{profileData.name}</h1>
                <p className="text-white/90">{profileData.email}</p>
                <div className="flex items-center mt-3 space-x-6">
                  <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                    <FireIcon className="w-4 h-4 mr-1" />
                    <span className="text-sm font-medium">{profileData.streak?.current || 0} day streak</span>
                  </div>
                  <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                    <TrophyIcon className="w-4 h-4 mr-1" />
                    <span className="text-sm font-medium">Level {profileData.level || 1}</span>
                  </div>
                  <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                    <StarIcon className="w-4 h-4 mr-1" />
                    <span className="text-sm font-medium">{profileData.xp || 0} XP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Profile */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <div className="w-1 h-6 bg-primary-600 rounded-full mr-3"></div>
                  Personal Information
                </h2>
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-2 rounded-lg transition-colors"
                  >
                    <PencilIcon className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        disabled
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">College</label>
                      <input
                        type="text"
                        name="college"
                        value={formData.college}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Your college name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                      <input
                        type="text"
                        name="branch"
                        value={formData.branch}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Your branch/stream"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Skill Level</label>
                      <select
                        name="skillLevel"
                        value={formData.skillLevel}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Preparation Stage</label>
                      <select
                        name="preparationStage"
                        value={formData.preparationStage}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="just started">Just Started</option>
                        <option value="learning basics">Learning Basics</option>
                        <option value="practicing problems">Practicing Problems</option>
                        <option value="mock interviews">Mock Interviews</option>
                        <option value="ready for placements">Ready for Placements</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma-separated)</label>
                    <input
                      type="text"
                      value={formData.skills.join(', ')}
                      onChange={(e) => handleArrayChange('skills', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., JavaScript, React, Node.js, Python"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Companies (comma-separated)</label>
                    <input
                      type="text"
                      value={formData.targetCompanies.join(', ')}
                      onChange={(e) => handleArrayChange('targetCompanies', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., Google, Microsoft, Amazon"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">GitHub Profile</label>
                      <input
                        type="url"
                        name="githubProfile"
                        value={formData.githubProfile}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="https://github.com/username"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn Profile</label>
                      <input
                        type="url"
                        name="linkedinProfile"
                        value={formData.linkedinProfile}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="https://linkedin.com/in/username"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Full Name</p>
                      <p className="font-medium text-gray-900">{profileData.name || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-900">{profileData.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">College</p>
                      <p className="font-medium text-gray-900">{profileData.college || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Branch</p>
                      <p className="font-medium text-gray-900">{profileData.branch || 'Not set'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Skill Level</p>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-800 capitalize">
                        {profileData.skillLevel || 'beginner'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Preparation Stage</p>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 capitalize">
                        {profileData.preparationStage || 'just started'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-2">Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {profileData.skills?.length > 0 ? (
                        profileData.skills.map((skill, index) => (
                          <span key={index} className="inline-flex px-3 py-1 text-sm bg-gray-100 text-gray-800 rounded-full">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500">No skills added</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-2">Target Companies</p>
                    <div className="flex flex-wrap gap-2">
                      {profileData.targetCompanies?.length > 0 ? (
                        profileData.targetCompanies.map((company, index) => (
                          <span key={index} className="inline-flex px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full">
                            {company}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500">No target companies added</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">GitHub</p>
                      {profileData.githubProfile ? (
                        <a
                          href={profileData.githubProfile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-600 hover:text-primary-700 flex items-center"
                        >
                          <LinkIcon className="w-4 h-4 mr-1" />
                          View Profile
                        </a>
                      ) : (
                        <span className="text-gray-500">Not linked</span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">LinkedIn</p>
                      {profileData.linkedinProfile ? (
                        <a
                          href={profileData.linkedinProfile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-600 hover:text-primary-700 flex items-center"
                        >
                          <LinkIcon className="w-4 h-4 mr-1" />
                          View Profile
                        </a>
                      ) : (
                        <span className="text-gray-500">Not linked</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Stats Card */}
            <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-1 h-5 bg-primary-600 rounded-full mr-3"></div>
                Progress Stats
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center">
                    <FireIcon className="w-5 h-5 text-orange-500 mr-2" />
                    <span className="text-gray-700 font-medium">Current Streak</span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">{profileData.streak?.current || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center">
                    <TrophyIcon className="w-5 h-5 text-yellow-500 mr-2" />
                    <span className="text-gray-700 font-medium">Longest Streak</span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">{profileData.streak?.longest || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center">
                    <StarIcon className="w-5 h-5 text-purple-500 mr-2" />
                    <span className="text-gray-700 font-medium">Total XP</span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">{profileData.xp || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <AcademicCapIcon className="w-5 h-5 text-blue-500 mr-2" />
                    <span className="text-gray-700 font-medium">Level</span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">{profileData.level || 1}</span>
                </div>
              </div>
            </div>

            {/* Progress Overview Card */}
            <div className="bg-gradient-to-br from-primary-500 to-secondary-600 rounded-lg shadow p-6 text-white">
              <h3 className="text-lg font-semibold mb-4">Progress Overview</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white/80">Profile Completion</span>
                  <span className="font-bold">{calculateProfileCompletion(profileData)}%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div className="bg-white rounded-full h-2" style={{width: `${calculateProfileCompletion(profileData)}%`}}></div>
                </div>
                <div className="text-sm text-white/80 mt-3">
                  Keep adding skills and update your profile to reach 100%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
