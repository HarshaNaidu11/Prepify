import React from 'react';
import { 
  CodeBracketIcon,
  AcademicCapIcon,
  BookOpenIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';

const Problems = () => {
  const platforms = [
    {
      name: 'LeetCode',
      icon: (
        <div className="w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none">
            <path d="M22.5 10.5L12 3L1.5 10.5V16.5L12 21L22.5 16.5V10.5Z" stroke="#FFA116" strokeWidth="2" fill="#FFA116" fillOpacity="0.1"/>
            <path d="M12 3L1.5 10.5L12 18L22.5 10.5L12 3Z" stroke="#FFA116" strokeWidth="2" fill="#FFA116"/>
            <path d="M12 18L1.5 10.5V16.5L12 21V18Z" stroke="#FFA116" strokeWidth="2" fillOpacity="0.3"/>
            <path d="M12 18L22.5 10.5V16.5L12 21V18Z" stroke="#FFA116" strokeWidth="2" fillOpacity="0.3"/>
          </svg>
        </div>
      ),
      description: 'Practice coding interview questions with a huge collection of algorithm problems. Great for technical interview preparation.',
      url: 'https://leetcode.com',
      color: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100',
      features: ['1500+ problems', 'Contests', 'Interview prep', 'Discussions']
    },
    {
      name: 'Codeforces',
      icon: (
        <div className="w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2" fill="#1E8A3E"/>
            <text x="12" y="14" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold" fontFamily="Arial">CF</text>
          </svg>
        </div>
      ),
      description: 'Competitive programming platform with regular contests and challenging algorithmic problems.',
      url: 'https://codeforces.com',
      color: 'bg-red-50 border-red-200 hover:bg-red-100',
      features: ['Contests', 'Rating system', 'Problem sets', 'Community']
    },
    {
      name: 'CodeChef',
      icon: (
        <div className="w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2" fill="#5B463D"/>
            <path d="M8 8h8v8H8z" fill="white"/>
            <path d="M10 6h4v2h-4z" fill="white"/>
            <path d="M6 10h2v4H6z" fill="white"/>
            <path d="M16 10h2v4h-2z" fill="white"/>
            <path d="M10 16h4v2h-4z" fill="white"/>
          </svg>
        </div>
      ),
      description: 'Indian competitive programming platform with monthly contests and practice problems.',
      url: 'https://www.codechef.com',
      color: 'bg-orange-50 border-orange-200 hover:bg-orange-100',
      features: ['Monthly contests', 'Practice problems', 'Rating system', 'Indian community']
    },
    {
      name: 'HackerRank',
      icon: (
        <div className="w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2" fill="#00EA64"/>
            <path d="M12 6L4 10v8l8 4 8-4V8l-8-4z" fill="white"/>
            <path d="M4 10l8 4 8-4" fill="#00C853"/>
            <path d="M12 12l8-4v8l-8-4z" fill="#00BFA5"/>
          </svg>
        </div>
      ),
      description: 'Practice coding challenges and prepare for interviews with domain-specific problems.',
      url: 'https://www.hackerrank.com',
      color: 'bg-green-50 border-green-200 hover:bg-green-100',
      features: ['30+ domains', 'Interview kits', 'Certifications', 'Skill tracks']
    },
    {
      name: 'GeeksForGeeks',
      icon: (
        <div className="w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2" fill="#2F8D46"/>
            <path d="M6 6h12v12H6z" fill="white"/>
            <path d="M8 8h8v2H8z" fill="#2F8D46"/>
            <path d="M8 11h8v2H8z" fill="#2F8D46"/>
            <path d="M8 14h8v2H8z" fill="#2F8D46"/>
          </svg>
        </div>
      ),
      description: 'Computer science portal with geeks-focused coding problems and tutorials.',
      url: 'https://practice.geeksforgeeks.org',
      color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
      features: ['Company questions', 'Tutorials', 'Interview prep', 'DSA practice']
    },
    {
      name: 'AtCoder',
      icon: (
        <div className="w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2" fill="#000000"/>
            <text x="12" y="14" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="Arial">AC</text>
          </svg>
        </div>
      ),
      description: 'Japanese competitive programming platform known for high-quality problems and contests.',
      url: 'https://atcoder.jp',
      color: 'bg-gray-50 border-gray-200 hover:bg-gray-100',
      features: ['Regular contests', 'Quality problems', 'Japanese community', 'Beginner friendly']
    },
    {
      name: 'TopCoder',
      icon: (
        <div className="w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2" fill="#FF9900"/>
            <path d="M12 6L6 10v8l6 4 6-4v-8l-6-4z" fill="white"/>
            <path d="M6 10l6 4 6-4" fill="#FF6600"/>
          </svg>
        </div>
      ),
      description: 'One of the oldest competitive programming platforms with algorithm competitions.',
      url: 'https://www.topcoder.com',
      color: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
      features: ['SRM contests', 'Marathon matches', 'Algorithm challenges', 'Prize money']
    },
    {
      name: 'HackerEarth',
      icon: (
        <div className="w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2" fill="#003D57"/>
            <path d="M8 8h8v8H8z" fill="white"/>
            <circle cx="12" cy="12" r="2" fill="#003D57"/>
          </svg>
        </div>
      ),
      description: 'Global platform for coding challenges, hackathons, and hiring challenges.',
      url: 'https://www.hackerearth.com',
      color: 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100',
      features: ['Hackathons', 'Hiring challenges', 'Practice problems', 'Recruitment']
    }
  ];

  const handlePlatformClick = (url, name) => {
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Coding Platforms</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose your preferred coding platform to practice algorithms, participate in contests, and prepare for interviews
          </p>
        </div>

        {/* Platform Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {platforms.map((platform, index) => (
            <div
              key={index}
              onClick={() => handlePlatformClick(platform.url, platform.name)}
              className={`border-2 rounded-xl p-6 cursor-pointer transition-all duration-200 transform hover:scale-105 ${platform.color}`}
            >
              <div className="text-center">
                {/* Platform Icon */}
                <div className="text-5xl mb-4">{platform.icon}</div>
                
                {/* Platform Name */}
                <h3 className="text-xl font-bold text-gray-900 mb-3">{platform.name}</h3>
                
                {/* Description */}
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {platform.description}
                </p>
                
                {/* Features */}
                <div className="flex flex-wrap gap-2 justify-center mb-4">
                  {platform.features.map((feature, featureIndex) => (
                    <span
                      key={featureIndex}
                      className="inline-block px-2 py-1 text-xs bg-white bg-opacity-60 rounded-full text-gray-700"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
                
                {/* Visit Button */}
                <button className="w-full bg-white bg-opacity-80 hover:bg-opacity-100 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center">
                  <CodeBracketIcon className="w-4 h-4 mr-2" />
                  Visit {platform.name}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Resources */}
        <div className="mt-16 bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">How to Choose a Platform</h2>
            <p className="text-gray-600">Consider your goals and experience level</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <AcademicCapIcon className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">For Interview Prep</h3>
              <p className="text-gray-600 text-sm">
                LeetCode and HackerRank are best for technical interview preparation with company-specific questions.
              </p>
            </div>
            
            <div className="text-center">
              <LightBulbIcon className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">For Competitive Programming</h3>
              <p className="text-gray-600 text-sm">
                Codeforces, AtCoder, and TopCoder offer the best competitive programming experience.
              </p>
            </div>
            
            <div className="text-center">
              <BookOpenIcon className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">For Learning</h3>
              <p className="text-gray-600 text-sm">
                GeeksForGeeks and HackerRank provide structured learning paths and tutorials.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-12 text-center">
          <p className="text-gray-500 text-sm">
            Click on any platform to start practicing. Each platform offers unique features and problem sets to help you improve your coding skills.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Problems;
