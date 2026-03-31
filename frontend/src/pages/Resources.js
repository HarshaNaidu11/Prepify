import React, { useState, useEffect } from 'react';
import api, { API_BASE_URL } from '../utils/axios';
import toast from 'react-hot-toast';
import { 
  BookOpenIcon,
  MagnifyingGlassIcon,
  ArrowTopRightOnSquareIcon,
  StarIcon,
  AcademicCapIcon,
  PlusIcon,
  CloudArrowUpIcon,
  DocumentIcon,
  LinkIcon
} from '@heroicons/react/24/outline';
import ResourceUpload from '../components/ResourceUpload';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [ratingResourceId, setRatingResourceId] = useState(null);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/resources');
      setResources(response.data.resources);
      setFilteredResources(response.data.resources);
    } catch (error) {
      toast.error('Failed to fetch resources');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = resources;
    
    // Apply search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(resource => 
        resource.title?.toLowerCase().includes(searchLower) ||
        resource.description?.toLowerCase().includes(searchLower) ||
        resource.author?.toLowerCase().includes(searchLower) ||
        resource.tags?.some(tag => tag.toLowerCase().includes(searchLower)) ||
        resource.companySpecific?.some(company => company.toLowerCase().includes(searchLower))
      );
    }
    
    // Apply type filter
    if (selectedType) {
      filtered = filtered.filter(resource => resource.type === selectedType);
    }
    
    // Apply subject filter
    if (selectedSubject) {
      filtered = filtered.filter(resource => resource.subject === selectedSubject);
    }
    
    setFilteredResources(filtered);
  }, [resources, searchTerm, selectedType, selectedSubject]);

  const handleAddResource = async (resourceData) => {
    try {
      console.log('Adding resource with data:', resourceData);
      const response = await api.post('/api/resources', resourceData);
      console.log('Add resource response:', response.data);
      setResources(prev => [...prev, response.data.resource]);
      setFilteredResources(prev => [...prev, response.data.resource]);
      setShowAddModal(false);
      toast.success('Resource added successfully!');
    } catch (error) {
      console.error('Add resource error:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Failed to add resource');
    }
  };

  const handleUploadSuccess = (uploadedResources) => {
    if (Array.isArray(uploadedResources)) {
      setResources(prev => [...prev, ...uploadedResources]);
      setFilteredResources(prev => [...prev, ...uploadedResources]);
      toast.success(`${uploadedResources.length} resources uploaded successfully!`);
    } else {
      setResources(prev => [...prev, uploadedResources]);
      setFilteredResources(prev => [...prev, uploadedResources]);
      toast.success('Resource uploaded successfully!');
    }
    setShowUploadModal(false);
    fetchResources(); // Refresh the list
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDownload = async (resourceId) => {
    try {
      const resource = resources.find((item) => item._id === resourceId);
      const response = await fetch(`${API_BASE_URL}/api/resources/download/${resourceId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Download failed');
      }

      const contentType = response.headers.get('content-type') || '';
      const contentDisposition = response.headers.get('content-disposition') || '';
      
      // Treat any non-JSON response as a downloadable file.
      if (!contentType.includes('application/json')) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const headerFilename = contentDisposition.split('filename=')[1]?.replace(/"/g, '');
        a.download = headerFilename || resource?.fileName || resource?.title || 'resource';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast.success('Download started!');
      } 
      // Handle link resources - open in new tab
      else if (contentType && contentType.includes('application/json')) {
        const result = await response.json();
        if (result.success && result.url) {
          window.open(result.url, '_blank');
          toast.success('Opening resource in new tab!');
        } else {
          throw new Error(result.message || 'Failed to open resource');
        }
      } else {
        throw new Error('Unexpected response type while downloading resource');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to download resource');
    }
  };

  const handleDeleteResource = async (resourceId) => {
    try {
      const confirmed = window.confirm('Are you sure you want to delete this resource? This action cannot be undone.');
      
      if (!confirmed) {
        return;
      }

      const response = await api.delete(`/api/resources/${resourceId}`);
      
      if (response.data.success) {
        setResources(prev => prev.filter(resource => resource._id !== resourceId));
        setFilteredResources(prev => prev.filter(resource => resource._id !== resourceId));
        toast.success('Resource deleted successfully!');
      } else {
        toast.error(response.data.message || 'Failed to delete resource');
      }
    } catch (error) {
      console.error('Delete resource error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete resource');
    }
  };

  const handleRateResource = async (resourceId, rating) => {
    try {
      setRatingResourceId(resourceId);
      const response = await api.put(`/api/resources/${resourceId}`, { rating });
      const updatedResource = response.data.resource;

      setResources(prev =>
        prev.map(resource => (resource._id === resourceId ? updatedResource : resource))
      );
      setFilteredResources(prev =>
        prev.map(resource => (resource._id === resourceId ? updatedResource : resource))
      );

      toast.success(`Rated ${rating} star${rating > 1 ? 's' : ''}`);
    } catch (error) {
      console.error('Rate resource error:', error);
      toast.error(error.response?.data?.message || 'Failed to rate resource');
    } finally {
      setRatingResourceId(null);
    }
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'textbook': return '📚';
      case 'reference-book': return '📖';
      case 'website': return '🌐';
      case 'video': return '🎥';
      case 'course': return '🎓';
      case 'article': return '📄';
      case 'research-paper': return '📜';
      default: return '📄';
    }
  };

  const getRatingStars = (resource) => {
    return Array.from({ length: 5 }, (_, index) => (
      <button
        key={index}
        type="button"
        onClick={() => handleRateResource(resource._id, index + 1)}
        disabled={ratingResourceId === resource._id}
        className="disabled:cursor-not-allowed"
        title={`Rate ${index + 1} star${index > 0 ? 's' : ''}`}
      >
        <StarIcon
          className={`w-4 h-4 transition-colors ${
            index < (resource.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-300'
          }`}
        />
      </button>
    ));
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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Learning Resources</h1>
          <p className="text-gray-600 mt-2">Access curated study materials and resources</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search resources..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Types</option>
                <option value="textbook">Textbooks</option>
                <option value="reference-book">Reference Books</option>
                <option value="notes">Study Notes</option>
                <option value="presentation">Presentations</option>
                <option value="assignment">Assignments</option>
                <option value="article">Articles</option>
                <option value="research-paper">Research Papers</option>
                <option value="course">Courses</option>
                <option value="video">Videos</option>
                <option value="website">Websites</option>
              </select>

              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Subjects</option>
                <option value="computer-science">Computer Science</option>
                <option value="mathematics">Mathematics</option>
                <option value="aptitude">Aptitude</option>
                <option value="programming">Programming</option>
                <option value="general-knowledge">General Knowledge</option>
                <option value="english">English</option>
                <option value="reasoning">Reasoning</option>
              </select>

              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors flex items-center"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Add Link
              </button>

              <button
                onClick={() => setShowUploadModal(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors flex items-center"
              >
                <CloudArrowUpIcon className="w-5 h-5 mr-2" />
                Upload File
              </button>
            </div>
          </div>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((resource) => (
            <div key={resource._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{getTypeIcon(resource.type)}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{resource.title}</h3>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        resource.isFree ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                      }`}>
                        {resource.isFree ? 'Free' : 'Premium'}
                      </span>
                      <div className="flex items-center">
                        {getRatingStars(resource)}
                        <span className="text-sm text-gray-600 ml-1">({resource.rating || 0})</span>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500 capitalize">{resource.type}</span>
                  </div>
                </div>
                <BookOpenIcon className="w-6 h-6 text-gray-400" />
              </div>

              <p className="text-gray-600 text-sm mb-4">{resource.description}</p>

              {/* File Information */}
              {resource.fileType && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">
                        {resource.fileType === 'pdf' ? '📄' :
                         resource.fileType === 'docx' ? '📝' :
                         resource.fileType === 'pptx' ? '📊' :
                         resource.fileType === 'image' ? '🖼️' :
                         resource.fileType === 'zip' ? '🗜️' : '📄'}
                      </span>
                      <span className="text-sm font-medium text-gray-700 uppercase">
                        {resource.fileType}
                      </span>
                    </div>
                    {resource.fileSize && (
                      <span className="text-xs text-gray-500">
                        {formatFileSize(resource.fileSize)}
                      </span>
                    )}
                  </div>
                  {resource.fileName && (
                    <p className="text-xs text-gray-600 mt-1 truncate">{resource.fileName}</p>
                  )}
                </div>
              )}

              {resource.author && (
                <div className="mb-2">
                  <span className="text-sm text-gray-500">Author: </span>
                  <span className="text-sm font-medium text-gray-900">{resource.author}</span>
                  {resource.year && (
                    <span className="text-sm text-gray-500"> ({resource.year})</span>
                  )}
                </div>
              )}

              {resource.subject && (
                <div className="mb-2">
                  <span className="inline-flex px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                    {resource.subject}
                  </span>
                </div>
              )}

              {resource.tags && resource.tags.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {resource.tags.map((tag, index) => (
                      <span key={index} className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mt-4 space-x-2">
                {resource.fileType && resource.fileType !== 'link' ? (
                  <button
                    onClick={() => handleDownload(resource._id)}
                    className="flex-1 inline-flex items-center justify-center text-primary-600 hover:text-primary-500 text-sm font-medium"
                  >
                    <DocumentIcon className="w-4 h-4 mr-2" />
                    Download
                  </button>
                ) : resource.url ? (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center text-primary-600 hover:text-primary-500 text-sm font-medium"
                  >
                    <ArrowTopRightOnSquareIcon className="w-4 h-4 mr-2" />
                    View Resource
                  </a>
                ) : null}
                
                <button
                  onClick={() => handleDeleteResource(resource._id)}
                  className="text-red-600 hover:text-red-500 text-sm font-medium"
                  title="Delete resource"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.142 2H7a2 2 0 01-2 2v6a2 2 0 012 2h10a2 2 0 012-2V9a2 2 0 00-2-2h-3.586a2 2 0 00-1.415-1.714L14 4m0 0-1.415 1.714L4.586 9A2 2 0 003 9v6a2 2 0 002 2h10a2 2 0 002-2V9a2 2 0 00-2-2z" />
                  </svg>
                </button>
                
                {resource.downloads > 0 && (
                  <span className="text-xs text-gray-500">
                    {resource.downloads} downloads
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredResources.length === 0 && (
          <div className="text-center py-12">
            <BookOpenIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
            <p className="text-gray-600">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* Add Resource Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Add New Resource</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                
                // Get form values
                const title = e.target.title.value.trim();
                const description = e.target.description.value.trim();
                const type = e.target.type.value;
                const subject = e.target.subject.value;
                const url = e.target.url.value.trim();
                const author = e.target.author.value.trim();
                const year = e.target.year.value;
                const rating = e.target.rating.value;
                const tags = e.target.tags.value.trim();
                const difficulty = e.target.difficulty?.value || 'beginner';
                const estimatedTime = e.target.estimatedTime?.value?.trim() || '';
                const companySpecific = e.target.companySpecific?.value?.trim() || '';
                const prerequisites = e.target.prerequisites?.value?.trim() || '';
                const learningObjectives = e.target.learningObjectives?.value?.trim() || '';
                
                // Validation
                if (!title) {
                  toast.error('Title is required');
                  return;
                }
                
                if (!description) {
                  toast.error('Description is required');
                  return;
                }
                
                if (!type) {
                  toast.error('Resource type is required');
                  return;
                }
                
                if (!subject) {
                  toast.error('Subject is required');
                  return;
                }
                
                if (!url) {
                  toast.error('URL is required');
                  return;
                }
                
                if (!isValidUrl(url)) {
                  toast.error('Please enter a valid URL');
                  return;
                }
                
                const formData = {
                  title,
                  description,
                  type,
                  subject,
                  url,
                  author,
                  year: parseInt(year) || null,
                  rating: parseInt(rating) || 0,
                  tags,
                  difficulty,
                  estimatedTime,
                  companySpecific,
                  prerequisites,
                  learningObjectives
                };
                
                handleAddResource(formData);
              }}>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                      <input
                        type="text"
                        name="title"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="e.g., Introduction to Algorithms"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                      <select
                        name="type"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="">Select type</option>
                        <option value="textbook">Textbook</option>
                        <option value="reference-book">Reference Book</option>
                        <option value="notes">Study Notes</option>
                        <option value="presentation">Presentation</option>
                        <option value="assignment">Assignment</option>
                        <option value="article">Article</option>
                        <option value="research-paper">Research Paper</option>
                        <option value="course">Course</option>
                        <option value="video">Video</option>
                        <option value="website">Website</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                      <select
                        name="subject"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="">Select subject</option>
                        <option value="computer-science">Computer Science</option>
                        <option value="mathematics">Mathematics</option>
                        <option value="aptitude">Aptitude</option>
                        <option value="programming">Programming</option>
                        <option value="general-knowledge">General Knowledge</option>
                        <option value="english">English</option>
                        <option value="reasoning">Reasoning</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                      <input
                        type="number"
                        name="year"
                        min="1900"
                        max={new Date().getFullYear()}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        placeholder="e.g., 2023"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
                    <input
                      type="text"
                      name="author"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating (1-5)</label>
                    <select
                      name="rating"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="1">1 - Poor</option>
                      <option value="2">2 - Fair</option>
                      <option value="3">3 - Good</option>
                      <option value="4">4 - Very Good</option>
                      <option value="5">5 - Excellent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL *</label>
                  <input
                    type="url"
                    name="url"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="https://example.com/resource"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                    <select
                      name="difficulty"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Time</label>
                    <input
                      type="text"
                      name="estimatedTime"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., 2 hours"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company Specific (comma-separated)</label>
                  <input
                    type="text"
                    name="companySpecific"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., Google, Microsoft, Amazon"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    name="tags"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., algorithms, data structures, interview prep"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea
                    name="description"
                    rows={4}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Detailed description of the resource..."
                  />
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
                    Add Resource
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Upload Resource Modal */}
      {showUploadModal && (
        <ResourceUpload
          onUploadSuccess={handleUploadSuccess}
          onClose={() => setShowUploadModal(false)}
        />
      )}
    </div>
  );
};

export default Resources;
