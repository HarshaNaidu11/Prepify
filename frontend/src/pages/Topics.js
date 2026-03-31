import React, { useState, useEffect } from 'react';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { 
  MagnifyingGlassIcon,
  AcademicCapIcon,
  BookOpenIcon,
  PlusIcon,
  XMarkIcon,
  PlayIcon
} from '@heroicons/react/24/outline';
import VideoCard from '../components/VideoCard';
import VideoPlayer from '../components/VideoPlayer';

const Topics = () => {
  const [topics, setTopics] = useState([]);
  const [filteredTopics, setFilteredTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoSearchTerm, setVideoSearchTerm] = useState('');
  const [videoLoading, setVideoLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('topics');

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/topics');
      setTopics(response.data.topics);
      setFilteredTopics(response.data.topics);
    } catch (error) {
      toast.error('Failed to fetch topics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = topics;
    
    if (searchTerm) {
      filtered = filtered.filter(topic => 
        topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        topic.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory) {
      filtered = filtered.filter(topic => topic.category === selectedCategory);
    }
    
    if (selectedDifficulty) {
      filtered = filtered.filter(topic => topic.difficulty === selectedDifficulty);
    }
    
    setFilteredTopics(filtered);
  }, [topics, searchTerm, selectedCategory, selectedDifficulty]);

  const handleAddTopic = async (topicData) => {
    try {
      const response = await api.post('/api/topics', topicData);
      setTopics(prev => [...prev, response.data.topic]);
      setFilteredTopics(prev => [...prev, response.data.topic]);
      setShowAddModal(false);
      toast.success('Topic added successfully');
    } catch (error) {
      toast.error('Failed to add topic');
    }
  };

  const searchVideos = async (query) => {
    if (!query.trim()) return;
    
    try {
      setVideoLoading(true);
      const response = await api.get(`/api/youtube/search/${encodeURIComponent(query)}`);
      setVideos(response.data.videos);
    } catch (error) {
      toast.error('Failed to fetch videos');
      console.error('Video search error:', error);
    } finally {
      setVideoLoading(false);
    }
  };

  const handleVideoSearch = (e) => {
    e.preventDefault();
    searchVideos(videoSearchTerm);
  };

  const playVideo = (video) => {
    setSelectedVideo(video);
  };

  const closeVideoPlayer = () => {
    setSelectedVideo(null);
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'computer-science': return '💻';
      case 'mathematics': return '🧮';
      case 'aptitude': return '🧠';
      case 'programming': return '💻';
      case 'general-knowledge': return '📚';
      default: return '📌';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Learning Topics</h1>
          <p className="text-gray-600 mt-2">Browse topics and watch educational videos to enhance your preparation</p>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('topics')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'topics'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <AcademicCapIcon className="w-5 h-5 inline mr-2" />
                Topics
              </button>
              <button
                onClick={() => setActiveTab('videos')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'videos'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <PlayIcon className="w-5 h-5 inline mr-2" />
                Video Resources
              </button>
            </nav>
          </div>
        </div>

        {activeTab === 'topics' && (
          <>
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search topics..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">All Categories</option>
                    <option value="computer-science">Computer Science</option>
                    <option value="mathematics">Mathematics</option>
                    <option value="aptitude">Aptitude</option>
                    <option value="programming">Programming</option>
                    <option value="general-knowledge">General Knowledge</option>
                  </select>

                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>

                  <button
                    onClick={() => setShowAddModal(true)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors flex items-center"
                  >
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Add Topic
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTopics.map((topic) => (
                <div key={topic._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl">{getCategoryIcon(topic.category)}</span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getDifficultyColor(topic.difficulty)}`}>
                      {topic.difficulty}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{topic.name}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">{topic.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {topic.tags?.map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('videos');
                      setVideoSearchTerm(topic.name);
                      searchVideos(topic.name);
                    }}
                    className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition-colors flex items-center justify-center"
                  >
                    <PlayIcon className="w-4 h-4 mr-2" />
                    Watch Videos
                  </button>
                </div>
              ))}
            </div>

            {filteredTopics.length === 0 && (
              <div className="text-center py-12">
                <AcademicCapIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No topics found</h3>
                <p className="text-gray-500">Try adjusting your search or filters</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'videos' && (
          <>
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <form onSubmit={handleVideoSearch} className="flex gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search for educational videos... (e.g., data structures, algorithms, interview preparation)"
                      value={videoSearchTerm}
                      onChange={(e) => setVideoSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={videoLoading}
                  className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {videoLoading ? 'Searching...' : 'Search Videos'}
                </button>
              </form>
            </div>

            {videoLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              </div>
            ) : videos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos.map((video, index) => (
                  <VideoCard key={index} video={video} onPlay={playVideo} />
                ))}
              </div>
            ) : videoSearchTerm ? (
              <div className="text-center py-12">
                <PlayIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No videos found</h3>
                <p className="text-gray-500">Try searching with different keywords</p>
              </div>
            ) : (
              <div className="text-center py-12">
                <PlayIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Search for Educational Videos</h3>
                <p className="text-gray-500">Enter a topic name to find relevant YouTube videos</p>
              </div>
            )}
          </>
        )}

        {selectedVideo && (
          <VideoPlayer video={selectedVideo} onClose={closeVideoPlayer} />
        )}

        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Add New Topic</h2>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = {
                    name: e.target.name.value,
                    description: e.target.description.value,
                    category: e.target.category.value,
                    difficulty: e.target.difficulty.value,
                    prerequisites: e.target.prerequisites.value,
                    learningObjectives: e.target.learningObjectives.value,
                    tags: e.target.tags.value
                  };
                  handleAddTopic(formData);
                }}>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                        <input
                          type="text"
                          name="name"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                          placeholder="e.g., Data Structures"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                        <select
                          name="category"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        >
                          <option value="">Select category</option>
                          <option value="computer-science">Computer Science</option>
                          <option value="mathematics">Mathematics</option>
                          <option value="aptitude">Aptitude</option>
                          <option value="programming">Programming</option>
                          <option value="general-knowledge">General Knowledge</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                      <textarea
                        name="description"
                        required
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Detailed description of the topic..."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty *</label>
                        <select
                          name="difficulty"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        >
                          <option value="">Select difficulty</option>
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                        <input
                          type="text"
                          name="tags"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                          placeholder="e.g., algorithms, data structures, interview"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Prerequisites (comma-separated)</label>
                      <textarea
                        name="prerequisites"
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="e.g., Basic programming, Mathematics fundamentals"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Learning Objectives (comma-separated)</label>
                      <textarea
                        name="learningObjectives"
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="e.g., Understand arrays, Implement sorting algorithms, Solve practice problems"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                      Add Topic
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

export default Topics;
