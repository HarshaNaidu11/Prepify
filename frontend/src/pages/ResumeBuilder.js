import React, { useState, useEffect } from 'react';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { 
  DocumentTextIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  CodeBracketIcon,
  StarIcon,
  CheckCircleIcon,
  XMarkIcon,
  PlusIcon,
  TrashIcon,
  CloudArrowUpIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const ResumeBuilder = () => {
  const [resume, setResume] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeSection, setActiveSection] = useState('upload');
  const [uploadedFile, setUploadedFile] = useState(null);

  useEffect(() => {
    fetchResumeAnalysis();
  }, []);

  const fetchResumeAnalysis = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/resume/analysis');
      setAnalysis(response.data.data);
      setResume(response.data.data);
    } catch (error) {
      // If no resume exists, set default state
      setResume({
        skills: [],
        experience: [],
        education: [],
        personalInfo: {
          name: '',
          email: '',
          phone: '',
          summary: ''
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a PDF, DOC, or DOCX file');
      return;
    }

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    setUploading(true);
    try {
      const response = await api.post('/api/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const { resume: parsedResume, analysis: atsAnalysis } = response.data.data;
      setResume(parsedResume);
      setAnalysis(atsAnalysis);
      setUploadedFile(file);
      
      toast.success('Resume uploaded and analyzed successfully! 🎉');
      setActiveSection('analysis');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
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
          <h1 className="text-3xl font-bold text-gray-900">Resume Analyzer</h1>
          <p className="text-gray-600 mt-2">Upload your resume to get comprehensive ATS analysis and skill recommendations</p>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveSection('upload')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeSection === 'upload'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <CloudArrowUpIcon className="w-5 h-5 inline mr-2" />
              Upload Resume
            </button>
            <button
              onClick={() => setActiveSection('analysis')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeSection === 'analysis'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              disabled={!analysis}
            >
              <ChartBarIcon className="w-5 h-5 inline mr-2" />
              Analysis Results
            </button>
          </nav>
        </div>

        {/* Upload Section */}
        {activeSection === 'upload' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-8">
              <div className="text-center">
                <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">Upload your resume</h3>
                <p className="mt-1 text-sm text-gray-600">
                  Supported formats: PDF, DOC, DOCX (Max 10MB)
                </p>
              </div>

              <div className="mt-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                  <input
                    type="file"
                    id="resume-upload"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  <label
                    htmlFor="resume-upload"
                    className="cursor-pointer"
                  >
                    {uploading ? (
                      <div className="space-y-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="text-sm text-gray-600">Analyzing your resume...</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="text-lg font-medium text-gray-900">
                          Drop your resume here or click to browse
                        </p>
                        <p className="text-sm text-gray-600">
                          PDF, DOC, DOCX files up to 10MB
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {uploadedFile && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <CheckCircleIcon className="w-5 h-5 text-green-600 mr-2" />
                    <span className="text-sm font-medium text-green-800">
                      {uploadedFile.name} uploaded successfully
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analysis Results Section */}
        {activeSection === 'analysis' && analysis && (
          <div className="space-y-6">
            {/* ATS Score Overview */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">ATS Score Analysis</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${getScoreBgColor(analysis.score)}`}>
                    <span className={`text-2xl font-bold ${getScoreColor(analysis.score)}`}>
                      {analysis.score}%
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-gray-900">Overall ATS Score</p>
                </div>
                
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-100">
                    <span className="text-2xl font-bold text-blue-600">
                      {analysis.skills?.found?.length || 0}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-gray-900">Skills Found</p>
                </div>
                
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100">
                    <span className="text-2xl font-bold text-red-600">
                      {analysis.missingSkills?.length || 0}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-gray-900">Critical Skills Missing</p>
                </div>
              </div>
            </div>

            {/* Skills Analysis */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                <CodeBracketIcon className="w-5 h-5 inline mr-2" />
                Skills Analysis
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Found Skills ({analysis.skills?.found?.length || 0})</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.skills?.found?.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Missing Skills ({analysis.missingSkills?.length || 0})</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.missingSkills?.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Experience Analysis */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                <BriefcaseIcon className="w-5 h-5 inline mr-2" />
                Experience Analysis
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">Experience Score</span>
                  <span className={`text-sm font-bold ${getScoreColor(analysis.experience?.score || 0)}`}>
                    {analysis.experience?.score || 0}/25
                  </span>
                </div>
                {analysis.experience?.feedback?.map((feedback, index) => (
                  <div key={index} className="text-sm text-gray-600">
                    • {feedback}
                  </div>
                ))}
                {resume?.experience?.map((exp, index) => (
                  <div key={index} className="border-l-4 border-blue-200 pl-4 py-2">
                    <h4 className="text-sm font-medium text-gray-900">{exp.position || exp.company}</h4>
                    <p className="text-sm text-gray-600">{exp.company} • {exp.duration}</p>
                    <p className="text-sm text-gray-500 mt-1">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Education Analysis */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                <AcademicCapIcon className="w-5 h-5 inline mr-2" />
                Education Analysis
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">Education Score</span>
                  <span className={`text-sm font-bold ${getScoreColor(analysis.education?.score || 0)}`}>
                    {analysis.education?.score || 0}/20
                  </span>
                </div>
                {analysis.education?.feedback?.map((feedback, index) => (
                  <div key={index} className="text-sm text-gray-600">
                    • {feedback}
                  </div>
                ))}
                {resume?.education?.map((edu, index) => (
                  <div key={index} className="border-l-4 border-green-200 pl-4 py-2">
                    <h4 className="text-sm font-medium text-gray-900">{edu.degree}</h4>
                    <p className="text-sm text-gray-600">{edu.institution} • {edu.year}</p>
                    <p className="text-sm text-gray-500 mt-1">{edu.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                <StarIcon className="w-5 h-5 inline mr-2" />
                Recommendations for Software Developer Role
              </h3>
              <div className="space-y-4">
                {analysis.missingSkills?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Critical Skills to Add:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {analysis.missingSkills?.map((skill, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <XMarkIcon className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-gray-700">{skill}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Improvement Suggestions:</h4>
                  <ul className="space-y-1">
                    {analysis.experience?.feedback?.map((feedback, index) => (
                      <li key={index} className="text-sm text-gray-600">• {feedback}</li>
                    ))}
                    {analysis.education?.feedback?.map((feedback, index) => (
                      <li key={index} className="text-sm text-gray-600">• {feedback}</li>
                    ))}
                    {analysis.format?.feedback?.map((feedback, index) => (
                      <li key={index} className="text-sm text-gray-600">• {feedback}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeBuilder;
