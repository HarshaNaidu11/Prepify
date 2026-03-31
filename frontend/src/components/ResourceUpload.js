import React, { useState } from 'react';
import api, { API_BASE_URL } from '../utils/axios';
import { 
  CloudArrowUpIcon,
  DocumentIcon,
  LinkIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ResourceUpload = ({ onUploadSuccess, onClose }) => {
  const [uploadMode, setUploadMode] = useState('file'); // 'file' or 'link'
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'textbook',
    subject: 'computer-science',
    author: '',
    year: '',
    rating: '0',
    tags: '',
    topics: [],
    difficulty: 'beginner',
    estimatedTime: '',
    companySpecific: '',
    prerequisites: '',
    learningObjectives: '',
    url: ''
  });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const resourceTypes = [
    { value: 'textbook', label: 'Textbook', icon: '📚' },
    { value: 'reference-book', label: 'Reference Book', icon: '📖' },
    { value: 'notes', label: 'Study Notes', icon: '📝' },
    { value: 'presentation', label: 'Presentation', icon: '📊' },
    { value: 'assignment', label: 'Assignment', icon: '📋' },
    { value: 'article', label: 'Article', icon: '📄' },
    { value: 'research-paper', label: 'Research Paper', icon: '🔬' },
    { value: 'course', label: 'Course', icon: '🎓' },
    { value: 'video', label: 'Video', icon: '🎥' },
    { value: 'website', label: 'Website', icon: '🌐' }
  ];

  const subjects = [
    { value: 'computer-science', label: 'Computer Science', icon: '💻' },
    { value: 'mathematics', label: 'Mathematics', icon: '🧮' },
    { value: 'aptitude', label: 'Aptitude', icon: '🧠' },
    { value: 'programming', label: 'Programming', icon: '💻' },
    { value: 'general-knowledge', label: 'General Knowledge', icon: '📚' },
    { value: 'english', label: 'English', icon: '📖' },
    { value: 'reasoning', label: 'Reasoning', icon: '🤔' }
  ];

  const difficulties = [
    { value: 'beginner', label: 'Beginner', color: 'bg-green-100 text-green-800' },
    { value: 'intermediate', label: 'Intermediate', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'advanced', label: 'Advanced', color: 'bg-red-100 text-red-800' }
  ];

  const acceptedFileTypes = [
    { type: 'PDF', extensions: ['.pdf'], icon: '📄' },
    { type: 'Word', extensions: ['.doc', '.docx'], icon: '📝' },
    { type: 'PowerPoint', extensions: ['.ppt', '.pptx'], icon: '📊' },
    { type: 'Excel', extensions: ['.xls', '.xlsx'], icon: '📈' },
    { type: 'Images', extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'], icon: '🖼️' },
    { type: 'Archives', extensions: ['.zip', '.rar', '.7z'], icon: '🗜️' },
    { type: 'Text', extensions: ['.txt', '.csv'], icon: '📄' }
  ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (selectedFile) => {
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (selectedFile.size > maxSize) {
      toast.error('File size must be less than 50MB');
      return;
    }

    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/zip',
      'application/x-rar-compressed',
      'application/x-7z-compressed',
      'text/plain',
      'text/csv'
    ];

    if (!validTypes.includes(selectedFile.type)) {
      toast.error('Invalid file type. Please upload PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, images, or archives.');
      return;
    }

    setFile(selectedFile);
    if (!formData.title) {
      setFormData(prev => ({
        ...prev,
        title: selectedFile.name.replace(/\.[^/.]+$/, '')
      }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (uploadMode === 'file' && !file) {
      toast.error('Please select a file to upload');
      return;
    }

    if (uploadMode === 'link' && !formData.url) {
      toast.error('Please enter a valid URL');
      return;
    }

    if (!formData.title || !formData.description || !formData.type || !formData.subject) {
      toast.error('Please fill in all required fields');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      if (uploadMode === 'file') {
        const uploadFormData = new FormData();

        Object.keys(formData).forEach(key => {
          if (formData[key] !== '') {
            uploadFormData.append(key, formData[key]);
          }
        });

        uploadFormData.append('file', file);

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

        uploadFormData.append('fileType', fileTypeMap[file.type] || 'other');

        const response = await fetch(`${API_BASE_URL}/api/resources/upload`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: uploadFormData
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Upload failed');
        }

        const result = await response.json();
        if (!result.success) {
          throw new Error('Upload failed');
        }

        toast.success('Resource uploaded successfully!');
        onUploadSuccess?.(result.resource || result.resources);
        onClose?.();
      } else {
        const payload = Object.fromEntries(
          Object.entries(formData).filter(([, value]) => value !== '' && value !== null)
        );

        const response = await api.post('/api/resources', payload);
        const result = response.data;

        if (!result.success) {
          throw new Error('Upload failed');
        }

        toast.success('Resource uploaded successfully!');
        onUploadSuccess?.(result.resource || result.resources);
        onClose?.();
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to upload resource');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    const iconMap = {
      'pdf': '📄',
      'doc': '📝',
      'docx': '📝',
      'ppt': '📊',
      'pptx': '📊',
      'xls': '📈',
      'xlsx': '📈',
      'jpg': '🖼️',
      'jpeg': '🖼️',
      'png': '🖼️',
      'gif': '🖼️',
      'webp': '🖼️',
      'zip': '🗜️',
      'rar': '🗜️',
      '7z': '🗜️',
      'txt': '📄',
      'csv': '📄'
    };
    return iconMap[ext] || '📄';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Upload Resource</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Upload Mode Toggle */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setUploadMode('file')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                uploadMode === 'file'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CloudArrowUpIcon className="w-5 h-5 inline mr-2" />
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setUploadMode('link')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                uploadMode === 'link'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <LinkIcon className="w-5 h-5 inline mr-2" />
              Add Link
            </button>
          </div>

          {/* File Upload Area */}
          {uploadMode === 'file' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select File
              </label>
              <div
                className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  id="resource-upload-input"
                  type="file"
                  onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.webp,.zip,.rar,.7z,.txt,.csv"
                />
                
                {file ? (
                  <div className="space-y-2">
                    <div className="text-4xl">{getFileIcon(file.name)}</div>
                    <p className="font-medium text-gray-900">{file.name}</p>
                    <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium"
                    >
                      Remove File
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mx-auto" />
                    <div>
                      <p className="text-gray-700 font-medium">
                        Drop your file here, or{' '}
                        <label
                          htmlFor="resource-upload-input"
                          className="cursor-pointer text-primary-600 hover:text-primary-500 font-medium"
                        >
                          browse
                        </label>
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Maximum file size: 50MB
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Supported File Types */}
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Supported file types:</p>
                <div className="flex flex-wrap gap-2">
                  {acceptedFileTypes.map((type) => (
                    <span
                      key={type.type}
                      className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                    >
                      <span className="mr-1">{type.icon}</span>
                      {type.type} {type.extensions.join(', ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* URL Input */}
          {uploadMode === 'link' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resource URL
              </label>
              <input
                type="url"
                name="url"
                value={formData.url}
                onChange={handleInputChange}
                placeholder="https://example.com/resource"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                required
              />
            </div>
          )}

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter resource title"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Author
              </label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                placeholder="Author name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              placeholder="Describe the resource content and what users will learn"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resource Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                required
              >
                <option value="">Select type</option>
                {resourceTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <select
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                required
              >
                <option value="">Select subject</option>
                {subjects.map((subject) => (
                  <option key={subject.value} value={subject.value}>
                    {subject.icon} {subject.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                placeholder="2024"
                min="1900"
                max="2030"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty
              </label>
              <select
                name="difficulty"
                value={formData.difficulty}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              >
                {difficulties.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estimated Time
              </label>
              <input
                type="text"
                name="estimatedTime"
                value={formData.estimatedTime}
                onChange={handleInputChange}
                placeholder="2 hours, 30 mins"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleInputChange}
              placeholder="algorithms, data structures, interview prep"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Specific (comma-separated)
              </label>
              <input
                type="text"
                name="companySpecific"
                value={formData.companySpecific}
                onChange={handleInputChange}
                placeholder="Google, Microsoft, Amazon"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prerequisites (comma-separated)
              </label>
              <input
                type="text"
                name="prerequisites"
                value={formData.prerequisites}
                onChange={handleInputChange}
                placeholder="Basic programming, Mathematics"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Learning Objectives (comma-separated)
            </label>
            <textarea
              name="learningObjectives"
              value={formData.learningObjectives}
              onChange={handleInputChange}
              rows={2}
              placeholder="Understand arrays, Implement sorting, Solve practice problems"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Uploading...</span>
                <span className="text-sm text-gray-500">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center"
            >
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                <>
                  <CloudArrowUpIcon className="w-4 h-4 mr-2" />
                  Upload Resource
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResourceUpload;
