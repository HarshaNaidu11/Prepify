const express = require('express');
const router = express.Router();
const Resume = require('../models/Resume');
const auth = require('../middleware/auth');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const natural = require('natural');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'), false);
    }
  }
});

// Comprehensive skills database for different roles
const skillsDatabase = {
  // Programming Languages
  programming: [
    'javascript', 'python', 'java', 'c++', 'c#', 'typescript', 'go', 'rust', 'php', 'ruby', 'swift', 'kotlin',
    'scala', 'perl', 'r', 'matlab', 'objective-c', 'dart', 'lua', 'bash', 'powershell', 'sql'
  ],
  
  // Frontend Technologies
  frontend: [
    'react', 'vue', 'angular', 'html', 'css', 'sass', 'scss', 'bootstrap', 'tailwind', 'webpack', 'vite',
    'next.js', 'gatsby', 'nuxt.js', 'svelte', 'alpine.js', 'jquery', 'typescript', 'redux', 'mobx',
    'styled-components', 'emotion', 'chakra-ui', 'material-ui', 'ant-design', 'tailwind'
  ],
  
  // Backend Technologies
  backend: [
    'node.js', 'express', 'django', 'flask', 'spring', 'laravel', 'rails', 'nestjs', 'fastapi',
    'asp.net', 'play framework', 'codeigniter', 'symfony', 'hapi', 'koa', 'adonisjs'
  ],
  
  // Databases
  databases: [
    'mysql', 'postgresql', 'mongodb', 'redis', 'sqlite', 'oracle', 'elasticsearch', 'cassandra',
    'dynamodb', 'firebase', 'supabase', 'neo4j', 'influxdb', 'clickhouse', 'snowflake'
  ],
  
  // Cloud & DevOps
  cloud: [
    'aws', 'azure', 'google cloud', 'docker', 'kubernetes', 'terraform', 'ansible', 'jenkins', 'gitlab ci',
    'circleci', 'github actions', 'travis ci', 'bamboo', 'teamcity', 'vagrant', 'packer', 'helm'
  ],
  
  // Tools & Platforms
  tools: [
    'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'slack', 'vs code', 'intellij', 'postman',
    'swagger', 'postman', 'chrome devtools', 'firefox devtools', 'npm', 'yarn', 'pnpm', 'webpack'
  ],
  
  // Testing & Quality
  testing: [
    'jest', 'mocha', 'jasmine', 'karma', 'cypress', 'playwright', 'selenium', 'testing-library',
    'unit testing', 'integration testing', 'e2e testing', 'tdd', 'bdd', 'ci/cd'
  ],
  
  // Architecture & Design
  architecture: [
    'microservices', 'serverless', 'event-driven', 'cqrs', 'ddd', 'clean architecture', 'mvc', 'mvp',
    'system design', 'database design', 'api design', 'rest', 'graphql', 'grpc', 'websockets'
  ],
  
  // Data & Analytics
  data: [
    'machine learning', 'artificial intelligence', 'data science', 'big data', 'analytics', 'business intelligence',
    'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy', 'r', 'spss', 'tableau'
  ],
  
  // Mobile Development
  mobile: [
    'react native', 'flutter', 'swift', 'kotlin', 'ionic', 'cordova', 'xamarin', 'android', 'ios',
    'mobile development', 'responsive design', 'pwa', 'app development'
  ],
  
  // Soft Skills
  softSkills: [
    'leadership', 'communication', 'teamwork', 'problem solving', 'critical thinking', 'project management',
    'agile', 'scrum', 'time management', 'collaboration', 'mentoring', 'presentation skills',
    'negotiation', 'analytical skills', 'creativity', 'adaptability', 'decision making'
  ],
  
  // Business & Domain Knowledge
  business: [
    'fintech', 'healthcare', 'e-commerce', 'education', 'social media', 'gaming', 'entertainment',
    'logistics', 'supply chain', 'retail', 'banking', 'insurance', 'travel', 'hospitality',
    'marketing', 'sales', 'customer service', 'hr', 'operations', 'finance', 'consulting'
  ],
  
  // Security & Compliance
  security: [
    'cybersecurity', 'information security', 'network security', 'application security', 'penetration testing',
    'owasp', 'iso 27001', 'gdpr', 'hipaa', 'pci dss', 'encryption', 'authentication',
    'authorization', 'oauth', 'jwt', 'ssl', 'firewall', 'intrusion detection'
  ]
};

// Extract text from uploaded file
const extractTextFromFile = async (file) => {
  try {
    if (file.mimetype === 'application/pdf') {
      const pdfData = await pdfParse(file.buffer);
      return pdfData.text;
    } else if (file.mimetype === 'application/msword' || file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return result.value;
    }
    return '';
  } catch (error) {
    console.error('Error extracting text:', error);
    return '';
  }
};

// Sanitize resume data to match MongoDB schema (handles malformed data from any source)
const sanitizeResumeForDB = (data) => {
  const sanitized = { ...data };

  // Ensure personalInfo has required fields
  sanitized.personalInfo = {
    name: (data.personalInfo?.name || '').toString().trim() || 'Extracted Name',
    email: (data.personalInfo?.email || '').toString().trim() || 'extracted@resume.local',
    phone: (data.personalInfo?.phone || '').toString().trim() || '',
    location: (data.personalInfo?.location || '').toString().trim() || '',
    summary: (data.personalInfo?.summary || '').toString().trim() || ''
  };

  // Ensure skills are objects { name, level, experience }, not strings
  sanitized.skills = (Array.isArray(data.skills) ? data.skills : []).map(skill => {
    if (typeof skill === 'string') {
      return { name: skill, level: 'intermediate', experience: '1-3' };
    }
    return {
      name: (skill?.name || '').toString().trim() || 'Unknown',
      level: ['beginner', 'intermediate', 'advanced', 'expert'].includes(skill?.level) ? skill.level : 'intermediate',
      experience: ['0-1', '1-3', '3-5', '5+'].includes(skill?.experience) ? skill.experience : '1-3'
    };
  }).filter(s => s.name);

  // Ensure education entries have all required fields
  const requiredEducationFields = ['institution', 'degree', 'branch', 'startYear', 'endYear', 'cgpa'];
  sanitized.education = (Array.isArray(data.education) ? data.education : []).map((edu, index) => {
    const e = typeof edu === 'object' && edu !== null ? edu : {};
    const startYear = typeof e.startYear === 'number' ? e.startYear : (parseInt(e.startYear, 10) || 2020 - index);
    const endYear = typeof e.endYear === 'number' ? e.endYear : (parseInt(e.endYear, 10) || 2024 - index);
    const cgpa = typeof e.cgpa === 'number' ? Math.min(10, Math.max(0, e.cgpa)) : (parseFloat(e.cgpa) || 8.0);
    const branch = (e.branch || '').toString().trim() || 'Computer Science';
    return {
      institution: (e.institution || '').toString().trim() || 'Extracted Institution',
      degree: (e.degree || '').toString().trim() || 'Extracted Degree',
      branch,
      startYear,
      endYear,
      cgpa,
      year: `${startYear} - ${endYear}`,
      description: [branch, `CGPA: ${cgpa}`].filter(Boolean).join(' • ')
    };
  }).filter(e => e.institution && e.degree);

  sanitized.experience = (Array.isArray(data.experience) ? data.experience : []).map((exp) => {
    const e = typeof exp === 'object' && exp !== null ? exp : {};
    const position = (e.position || e.title || '').toString().trim() || 'Experience';
    const company = (e.company || '').toString().trim();
    const duration = (e.duration || '').toString().trim();
    const description = (e.description || '').toString().trim();

    return {
      company,
      position,
      title: position,
      duration,
      description,
      technologies: Array.isArray(e.technologies) ? e.technologies.filter(Boolean) : []
    };
  }).filter(e => e.description || e.company || e.position);

  return sanitized;
};

const normalizeResumeLine = (line = '') => line.replace(/\s+/g, ' ').trim();

const uniqueLines = (lines = []) => {
  const seen = new Set();
  return lines.filter((line) => {
    const normalized = normalizeResumeLine(line).toLowerCase();
    if (!normalized || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
};

const knownSectionHeadingPatterns = [
  /^(summary|profile|objective)$/i,
  /^(skills?|technical skills?)$/i,
  /^(projects?)$/i,
  /^(experience|work experience|professional experience|employment history|internships?)$/i,
  /^(education|academic background|academics|qualifications?)$/i,
  /^(certifications?|achievements?|awards?)$/i,
  /^(positions? of responsibility|leadership|activities|extracurricular(?: activities)?)$/i,
  /^(publications?|languages?|interests?|contact)$/i
];

const isKnownSectionHeading = (line = '') => {
  const cleaned = normalizeResumeLine(line).replace(/[:|-]+$/, '');
  return knownSectionHeadingPatterns.some((pattern) => pattern.test(cleaned));
};

const extractSectionLines = (lines = [], headingPatterns = []) => {
  const startIndex = lines.findIndex((line) => {
    const cleaned = normalizeResumeLine(line).replace(/[:|-]+$/, '');
    return headingPatterns.some((pattern) => pattern.test(cleaned));
  });

  if (startIndex === -1) return [];

  const sectionLines = [];
  for (let i = startIndex + 1; i < lines.length; i += 1) {
    const line = normalizeResumeLine(lines[i]);
    if (!line) continue;
    if (isKnownSectionHeading(line)) break;
    sectionLines.push(line);
  }

  return uniqueLines(sectionLines);
};

const extractExperienceEntries = (lines = [], allSkills = []) => {
  if (!lines.length) return [];

  const entries = [];
  let currentEntry = [];

  const looksLikeExperienceHeader = (line) =>
    /(?:intern|engineer|developer|analyst|consultant|associate|research|designer|manager|trainee|freelance|software|backend|frontend|full.?stack|data)/i.test(line) ||
    /(?:\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b.*\b(?:19|20)\d{2}\b|\b(?:19|20)\d{2}\s*[-–]\s*(?:present|current|(?:19|20)\d{2})|\b\d+\s*(?:months?|years?)\b)/i.test(line) ||
    /(?:\bat\b|\bwith\b|\bfor\b|\|)/i.test(line);

  lines.forEach((line) => {
    const trimmed = normalizeResumeLine(line);
    const isBullet = /^[•\-]/.test(trimmed);

    if (currentEntry.length > 0 && !isBullet && looksLikeExperienceHeader(trimmed)) {
      entries.push(currentEntry);
      currentEntry = [trimmed];
      return;
    }

    currentEntry.push(trimmed);
  });

  if (currentEntry.length > 0) {
    entries.push(currentEntry);
  }

  return entries
    .map((entryLines) => {
      const combined = entryLines.join(' ');
      const header = entryLines[0] || '';
      const descriptionLines = entryLines.length > 1 ? entryLines.slice(1) : entryLines;

      const company =
        combined.match(/(?:at|with|for)\s+([^,|•]+?)(?=\s*(?:[-–|•,]|$))/i)?.[1]?.trim() ||
        header.split('|')[1]?.trim() ||
        '';

      const position =
        combined.match(/([A-Z][A-Za-z/&.\- ]*(?:Intern|Engineer|Developer|Analyst|Consultant|Associate|Researcher|Designer|Manager|Trainee))/)?.[1]?.trim() ||
        header.split('|')[0]?.trim() ||
        header;

      const duration =
        combined.match(/((?:\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b[\s,]*)?(?:19|20)\d{2}\s*[-–]\s*(?:present|current|(?:\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b[\s,]*)?(?:19|20)\d{2})|\b\d+\s*(?:months?|years?)\b)/i)?.[1]?.trim() ||
        '';

      const lineLower = combined.toLowerCase();
      const technologies = allSkills.filter((skill) => lineLower.includes(skill.toLowerCase()));

      return {
        company,
        position,
        title: position,
        duration,
        description: descriptionLines.join(' ').trim() || combined,
        technologies: [...new Set(technologies)]
      };
    })
    .filter((entry) => entry.description && !/^(experience|work experience|professional experience)$/i.test(entry.description));
};

const extractEducationEntries = (lines = []) => {
  if (!lines.length) return [];

  const entries = [];
  let currentEntry = [];

  const looksLikeEducationHeader = (line) =>
    /(?:university|college|institute|school|academy|b\.?tech|m\.?tech|bachelor|master|ph\.?d|mba|diploma|cgpa|gpa|percentage|\b(?:19|20)\d{2}\b)/i.test(line);

  lines.forEach((line) => {
    const trimmed = normalizeResumeLine(line);
    if (currentEntry.length > 0 && looksLikeEducationHeader(trimmed) && /(?:university|college|institute|school|academy|b\.?tech|m\.?tech|bachelor|master|ph\.?d|mba|diploma)/i.test(trimmed)) {
      const currentCombined = currentEntry.join(' ');
      if (/(?:cgpa|gpa|percentage|\b(?:19|20)\d{2}\b)/i.test(currentCombined)) {
        entries.push(currentEntry);
        currentEntry = [trimmed];
        return;
      }
    }
    currentEntry.push(trimmed);
  });

  if (currentEntry.length > 0) {
    entries.push(currentEntry);
  }

  return entries
    .map((entryLines) => {
      const combined = entryLines.join(' ');
      const degreeLine = entryLines.find((line) =>
        /(?:b\.?tech|m\.?tech|bachelor|master|ph\.?d|mba|diploma|b\.?e|m\.?e|b\.?sc|m\.?sc)/i.test(line)
      ) || '';
      const institutionLine = entryLines.find((line) =>
        /(?:university|college|institute|school|academy)/i.test(line)
      ) || '';
      const yearLine = entryLines.find((line) => /\b(?:19|20)\d{2}\b\s*[-–]\s*(?:\b(?:19|20)\d{2}\b|present|current)/i.test(line)) || combined;
      const scoreLine = entryLines.find((line) => /(?:cgpa|gpa|percentage|score)/i.test(line)) || combined;

      const institution =
        institutionLine ||
        combined.match(/([A-Z][A-Za-z&.,'\- ]+(?:University|College|Institute|School|Academy|Institute of Technology|Institute of Science and Technology))/)?.[1]?.trim() ||
        '';

      const degree =
        degreeLine ||
        combined.match(/((?:Bachelor|Master|B\.?Tech|M\.?Tech|B\.?E|M\.?E|B\.?Sc|M\.?Sc|Ph\.?D|MBA|Diploma)[A-Za-z0-9,&.\- ]*)/i)?.[1]?.trim() ||
        '';

      const yearMatch = yearLine.match(/((?:19|20)\d{2})\s*[-–]\s*((?:19|20)\d{2}|present|current)/i);
      const scoreMatch = scoreLine.match(/(?:cgpa|gpa|percentage|score)\s*[:\-]?\s*(\d+\.?\d*)/i);
      const branchMatch = degreeLine.match(/(?:in|of)\s+([A-Z][A-Za-z&.\- ]{2,})/);

      return {
        institution,
        degree,
        branch: branchMatch?.[1]?.trim() || 'Computer Science',
        startYear: yearMatch?.[1] ? parseInt(yearMatch[1], 10) : 2020,
        endYear: yearMatch?.[2] && /^\d{4}$/.test(yearMatch[2]) ? parseInt(yearMatch[2], 10) : 2024,
        cgpa: scoreMatch?.[1] ? Math.min(10, parseFloat(scoreMatch[1]) > 10 ? parseFloat(scoreMatch[1]) / 10 : parseFloat(scoreMatch[1])) : 8.0
      };
    })
    .filter((entry) => entry.institution || entry.degree);
};

// Enhanced resume text parsing with better pattern recognition
const parseResumeText = (text) => {
  const resume = {
    skills: [],
    experience: [],
    education: [],
    personalInfo: {
      name: 'Extracted Name',
      email: 'extracted@resume.local',
      phone: '',
      summary: ''
    }
  };

  const lines = text.split('\n').filter(line => line.trim().length > 0);
  const textLower = text.toLowerCase();

  // Enhanced name extraction - simpler patterns
  const namePatterns = [
    /^[A-Z][a-z]+ [A-Z][a-z]+$/,  // John Smith
    /^[A-Z][a-z]+,\s*[A-Z][a-z]+$/,  // Smith, John
    /^[A-Z][a-z]+-[A-Z][a-z]+$/,    // Smith-John
    /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+$/  // Multiple words
  ];
  
  for (const line of lines.slice(0, 5)) {
    const trimmedLine = line.trim();
    if (trimmedLine.length > 0 && trimmedLine.length < 60) {
      for (const pattern of namePatterns) {
        if (pattern.test(trimmedLine)) {
          resume.personalInfo.name = trimmedLine;
          break;
        }
      }
    }
    if (resume.personalInfo.name !== 'Extracted Name') break;
  }

  // Enhanced email extraction
  const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
  if (emailMatch) {
    resume.personalInfo.email = emailMatch[0];
  }

  // Enhanced phone extraction - simpler pattern
  const phoneMatch = text.match(/\b(?:\+?1[-.\s]?)?\(?(\d{3})\)?[-.\s]?(\d{3})[-.\s]?(\d{4})\b/);
  if (phoneMatch) {
    resume.personalInfo.phone = phoneMatch[0];
  }

  // Enhanced skills extraction using comprehensive database
  const allSkills = Object.values(skillsDatabase).flat();
  const foundSkills = [];
  
  // Extract skills with better pattern matching
  for (const skill of allSkills) {
    const skillLower = skill.toLowerCase();
    
    // Multiple pattern matching strategies
    const patterns = [
      new RegExp(`\\b${skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
      new RegExp(`\\b${skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+(?:experience|years?|yrs?)\\b`, 'i'),
      new RegExp(`\\b(?:proficient|experienced|skilled|knowledge|expert)\\s+in\\s+${skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
      new RegExp(`\\b${skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+(?:developer|engineer|specialist|architect)\\b`, 'i')
    ];
    
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        foundSkills.push(skill);
        break;
      }
    }
  }

  // Remove duplicates and categorize skills
  const uniqueSkills = [...new Set(foundSkills)].map(skill => {
    // Determine skill level based on context
    const skillContext = textLower.substring(
      Math.max(0, textLower.indexOf(skill.toLowerCase()) - 50),
      Math.min(text.length, textLower.indexOf(skill.toLowerCase()) + skill.length + 50)
    );
    
    let level = 'intermediate';
    let experience = '1-3';
    
    if (skillContext.includes('expert') || skillContext.includes('senior') || skillContext.includes('lead')) {
      level = 'advanced';
      experience = '5+';
    } else if (skillContext.includes('junior') || skillContext.includes('entry') || skillContext.includes('beginner')) {
      level = 'beginner';
      experience = '0-1';
    } else if (skillContext.includes('3+') || skillContext.includes('4+') || skillContext.includes('5+')) {
      experience = '3-5';
    }
    
    return { name: skill, level, experience };
  });

  resume.skills = uniqueSkills;

  const experienceSection = extractSectionLines(lines, [
    /^(experience|work experience|professional experience|employment history|internships?)$/i
  ]);

  if (experienceSection.length > 0) {
    resume.experience = extractExperienceEntries(experienceSection, allSkills).slice(0, 8);
  }

  const educationSection = extractSectionLines(lines, [
    /^(education|academic background|academics|qualifications?)$/i
  ]);

  if (educationSection.length > 0) {
    resume.education = extractEducationEntries(educationSection).slice(0, 5);
  }

  return sanitizeResumeForDB(resume);
};

// Enhanced ATS scoring system
const calculateATSScore = (resume) => {
  let score = 0;
  const maxScore = 100;
  const analysis = {
    score: 0,
    skills: { found: [], missing: [], score: 0, category: '' },
    experience: { score: 0, feedback: [], quality: 0 },
    education: { score: 0, feedback: [], quality: 0 },
    format: { score: 0, feedback: [], quality: 0 },
    keywords: { found: [], missing: [], score: 0 },
    structure: { score: 0, feedback: [] },
    missingSkills: []
  };

  // Enhanced skills analysis (35 points)
  const allRequiredSkills = Object.values(skillsDatabase).flat();
  const foundSkills = resume.skills ? resume.skills.map(skill => skill.name) : [];
  const uniqueFoundSkills = [...new Set(foundSkills)];
  
  // Categorize skills
  const skillCategories = {
    technical: 0,
    soft: 0,
    business: 0,
    tools: 0,
    domain: 0
  };
  
  uniqueFoundSkills.forEach(skill => {
    const skillLower = skill.toLowerCase();
    
    // Categorize skills
    if (skillsDatabase.programming.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.frontend.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.backend.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.databases.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.cloud.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.tools.includes(skill)) skillCategories.tools++;
    else if (skillsDatabase.testing.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.architecture.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.data.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.mobile.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.security.includes(skill)) skillCategories.technical++;
    else if (skillsDatabase.softSkills.includes(skill)) skillCategories.soft++;
    else if (skillsDatabase.business.includes(skill)) skillCategories.business++;
    else skillCategories.domain++;
  });
  
  analysis.skills.found = uniqueFoundSkills;
  analysis.skills.missing = allRequiredSkills.filter(skill => 
    !uniqueFoundSkills.some(found => found.toLowerCase() === skill.toLowerCase())
  );
  
  // Skills scoring based on diversity and depth
  const diversityBonus = Math.min(10, Object.keys(skillCategories).length * 2);
  const depthBonus = Math.min(15, uniqueFoundSkills.length * 3);
  analysis.skills.score = Math.min(35, diversityBonus + depthBonus);
  analysis.skills.category = Object.keys(skillCategories).length > 2 ? 'well-rounded' : 
                        Object.keys(skillCategories).length > 1 ? 'focused' : 'limited';
  score += analysis.skills.score;

  // Enhanced experience analysis (30 points)
  if (resume.experience && resume.experience.length > 0) {
    const expQuality = resume.experience.reduce((acc, exp) => {
      let quality = 5; // Base score
      
      // Check for detailed descriptions
      if (exp.description && exp.description.length > 50) quality += 2;
      if (exp.description && exp.description.length > 100) quality += 3;
      
      // Check for technologies
      if (exp.technologies && exp.technologies.length > 0) quality += 2;
      if (exp.technologies && exp.technologies.length > 3) quality += 2;
      
      // Check for company and position
      if (exp.company && exp.company !== 'Extracted Company') quality += 2;
      if (exp.position && exp.position !== 'Extracted Position') quality += 2;
      
      // Check for duration
      if (exp.duration && /\d+/.test(exp.duration)) quality += 1;
      
      return acc + quality;
    }, 0) / resume.experience.length;
    
    analysis.experience.score = Math.min(30, Math.round(expQuality));
    analysis.experience.quality = analysis.experience.score > 20 ? 'detailed' : 
                            analysis.experience.score > 10 ? 'good' : 'basic';
    analysis.experience.feedback.push(`Experience section found with ${analysis.experience.quality} quality`);
  } else {
    analysis.experience.feedback.push('No experience section found');
  }
  score += analysis.experience.score;

  // Enhanced education analysis (20 points)
  if (resume.education && resume.education.length > 0) {
    const eduQuality = resume.education.reduce((acc, edu) => {
      let quality = 5; // Base score
      
      // Check for complete information
      if (edu.institution && edu.institution !== 'Extracted Institution') quality += 2;
      if (edu.degree && edu.degree !== 'Extracted Degree') quality += 2;
      if (edu.cgpa && edu.cgpa > 0) quality += 1;
      if (edu.cgpa && edu.cgpa >= 7.0) quality += 1;
      
      // Check for realistic years
      const currentYear = new Date().getFullYear();
      if (edu.startYear && edu.endYear && 
          edu.startYear < currentYear && 
          edu.endYear <= currentYear + 1) quality += 1;
      
      return acc + quality;
    }, 0) / resume.education.length;
    
    analysis.education.score = Math.min(20, Math.round(eduQuality));
    analysis.education.quality = analysis.education.score > 15 ? 'detailed' : 
                           analysis.education.score > 10 ? 'good' : 'basic';
    analysis.education.feedback.push(`Education section found with ${analysis.education.quality} quality`);
  } else {
    analysis.education.feedback.push('No education section found');
  }
  score += analysis.education.score;

  // Enhanced format analysis (15 points)
  let formatScore = 15;
  const formatIssues = [];
  
  if (!resume.personalInfo.name || resume.personalInfo.name === 'Extracted Name') {
    formatScore -= 3;
    formatIssues.push('Missing or unclear name');
  }
  
  if (!resume.personalInfo.email || resume.personalInfo.email === 'extracted@resume.local') {
    formatScore -= 2;
    formatIssues.push('Missing or invalid email');
  }
  
  if (!resume.personalInfo.phone) {
    formatScore -= 1;
    formatIssues.push('Missing phone number');
  }
  
  // Check for professional summary
  if (!resume.personalInfo.summary) {
    formatScore -= 2;
    formatIssues.push('Missing professional summary');
  }
  
  // Check for proper structure
  if (!resume.skills || resume.skills.length === 0) {
    formatScore -= 3;
    formatIssues.push('Missing skills section');
  }
  
  if (!resume.experience || resume.experience.length === 0) {
    formatScore -= 3;
    formatIssues.push('Missing experience section');
  }
  
  if (!resume.education || resume.education.length === 0) {
    formatScore -= 3;
    formatIssues.push('Missing education section');
  }
  
  analysis.format.score = Math.max(0, formatScore);
  analysis.format.feedback = formatIssues;
  analysis.format.quality = analysis.format.score > 10 ? 'excellent' : 
                        analysis.format.score > 5 ? 'good' : 'needs improvement';
  score += analysis.format.score;

  // Keywords analysis (10 points)
  const importantKeywords = [
    'leadership', 'teamwork', 'communication', 'problem solving', 'project management',
    'agile', 'scrum', 'devops', 'microservices', 'rest api', 'graphql',
    'machine learning', 'data analysis', 'cloud computing', 'cybersecurity',
    'full stack', 'frontend', 'backend', 'database', 'testing'
  ];
  
  const textLower = resume.originalText ? resume.originalText.toLowerCase() : '';
  const foundKeywords = importantKeywords.filter(keyword => 
    textLower.includes(keyword.toLowerCase())
  );
  
  analysis.keywords.found = foundKeywords;
  analysis.keywords.missing = importantKeywords.filter(keyword => 
    !foundKeywords.includes(keyword)
  );
  analysis.keywords.score = Math.min(10, foundKeywords.length * 2);
  score += analysis.keywords.score;

  // Structure analysis (10 points)
  let structureScore = 10;
  const structureIssues = [];
  
  // Check for logical flow
  if (resume.skills && resume.experience && resume.education) {
    // Good structure
  structureScore = 10;
  structureIssues.push('Well-structured resume with all sections');
  analysis.structure.quality = 'excellent';
  } else {
    structureScore -= 5;
    structureIssues.push('Missing key sections');
    analysis.structure.quality = 'incomplete';
  }
  
  // Check for length and density
  if (resume.originalText) {
    const wordCount = resume.originalText.split(/\s+/).length;
    if (wordCount < 200) {
      structureScore -= 3;
      structureIssues.push('Resume too short');
    } else if (wordCount > 800) {
      structureScore -= 2;
      structureIssues.push('Resume too verbose');
    }
  }
  
  analysis.structure.score = Math.max(0, structureScore);
  analysis.structure.feedback = structureIssues;
  score += analysis.structure.score;

  // Critical missing skills for modern roles
  const criticalSkills = [
    'javascript', 'python', 'react', 'node.js', 'aws', 'docker', 'git', 'sql',
    'typescript', 'html', 'css', 'mongodb', 'postgresql', 'kubernetes'
  ];
  
  analysis.missingSkills = criticalSkills.filter(skill => 
    !uniqueFoundSkills.some(found => found.toLowerCase() === skill.toLowerCase())
  );

  analysis.score = Math.round(score);
  return analysis;
};

// Upload and analyze resume
router.post('/upload', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Extract text from file
    const text = await extractTextFromFile(req.file);
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from the uploaded file'
      });
    }

    // Parse resume text and sanitize for DB schema
    const parsedResume = sanitizeResumeForDB(parseResumeText(text));

    // Calculate ATS score
    const atsAnalysis = calculateATSScore(parsedResume);

    // Save or update resume in database
    let resume = await Resume.findOne({ owner: req.user.id });
    
    if (resume) {
      // Update existing resume
      resume.personalInfo = { ...resume.personalInfo, ...parsedResume.personalInfo };
      resume.skills = parsedResume.skills;
      resume.experience = parsedResume.experience;
      resume.education = parsedResume.education;
      resume.resumeScore = { overall: atsAnalysis.score };
      resume.atsAnalysis = atsAnalysis;
      resume.lastAnalyzed = new Date();
      resume.originalText = text;
    } else {
      // Create new resume
      resume = new Resume({
        owner: req.user.id,
        personalInfo: parsedResume.personalInfo,
        skills: parsedResume.skills,
        experience: parsedResume.experience,
        education: parsedResume.education,
        resumeScore: { overall: atsAnalysis.score },
        atsAnalysis: atsAnalysis,
        lastAnalyzed: new Date(),
        originalText: text
      });
    }

    await resume.save();

    res.json({
      success: true,
      message: 'Resume uploaded and analyzed successfully',
      data: {
        resume: parsedResume,
        analysis: atsAnalysis,
        extractedText: text
      }
    });

  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error processing resume'
    });
  }
});

// Get detailed resume analysis
router.get('/analysis', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ owner: req.user.id });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'No resume found. Please upload a resume first.'
      });
    }

    res.json({
      success: true,
      data: {
        skills: resume.skills,
        experience: (resume.experience || []).map((exp) => ({
          ...exp.toObject?.() || exp,
          title: exp.title || exp.position || exp.company || 'Experience'
        })),
        education: (resume.education || []).map((edu) => ({
          ...edu.toObject?.() || edu,
          year: edu.year || `${edu.startYear} - ${edu.endYear}`,
          description: edu.description || [edu.branch, typeof edu.cgpa === 'number' ? `CGPA: ${edu.cgpa}` : ''].filter(Boolean).join(' • ')
        })),
        atsAnalysis: resume.atsAnalysis,
        resumeScore: resume.resumeScore,
        lastAnalyzed: resume.lastAnalyzed
      }
    });

  } catch (error) {
    console.error('Resume analysis error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get user's resume
router.get('/', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ owner: req.user.id })
      .populate('owner', 'name email');

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    res.json({
      success: true,
      resume
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create or update resume
router.post('/', auth, async (req, res) => {
  try {
    // Sanitize incoming data to match schema (handles skills as strings, incomplete education, etc.)
    const resumeData = sanitizeResumeForDB(req.body);

    // Calculate resume score
    const score = calculateResumeScore(resumeData);

    let resume = await Resume.findOne({ owner: req.user.id });

    if (resume) {
      // Update existing resume
      if (resumeData.personalInfo) resume.personalInfo = resumeData.personalInfo;
      if (resumeData.skills) resume.skills = resumeData.skills;
      if (resumeData.education) resume.education = resumeData.education;
      if (resumeData.experience) resume.experience = resumeData.experience;
      if (resumeData.projects) resume.projects = resumeData.projects;
      if (resumeData.achievements) resume.achievements = resumeData.achievements;
      resume.resumeScore = { overall: typeof score === 'object' ? (score.score ?? score) : score };
      resume.lastAnalyzed = new Date();
      await resume.save();
    } else {
      // Create new resume
      const scoreValue = typeof score === 'object' ? (score.score ?? score) : score;
      resume = new Resume({
        owner: req.user.id,
        ...resumeData,
        resumeScore: { overall: scoreValue },
        lastAnalyzed: new Date()
      });
      await resume.save();
    }

    res.json({
      success: true,
      message: 'Resume saved successfully',
      resume
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete resume
router.delete('/', auth, async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ owner: req.user.id });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Calculate resume score (legacy function)
const calculateResumeScore = (resume) => {
  const score = {
    score: 0,
    sectionScores: {
      personalInfo: 0,
      experience: 0,
      education: 0,
      skills: 0,
      projects: 0,
      keywords: 0,
      length: 0
    },
    strengths: [],
    weaknesses: [],
    suggestions: []
  };

  // Personal info scoring
  if (resume.personalInfo?.name) score.sectionScores.personalInfo += 5;
  if (resume.personalInfo?.email) score.sectionScores.personalInfo += 5;
  if (resume.personalInfo?.phone) score.sectionScores.personalInfo += 5;
  if (resume.personalInfo?.summary) score.sectionScores.personalInfo += 5;

  // Experience scoring
  if (resume.experience && resume.experience.length > 0) {
    score.sectionScores.experience = Math.min(25, resume.experience.length * 8);
    score.strengths.push('Experience section included');
  } else {
    score.weaknesses.push('No experience section');
    score.suggestions.push('Add your work experience');
  }

  // Education scoring
  if (resume.education && resume.education.length > 0) {
    score.sectionScores.education = Math.min(20, resume.education.length * 10);
    score.strengths.push('Education section included');
  } else {
    score.weaknesses.push('No education section');
    score.suggestions.push('Add your education details');
  }

  // Skills scoring
  if (resume.skills && resume.skills.length > 0) {
    score.sectionScores.skills = Math.min(20, resume.skills.length * 2);
    score.strengths.push('Skills section included');
  } else {
    score.weaknesses.push('No skills section');
    score.suggestions.push('Add your technical skills');
  }

  // Projects scoring
  if (resume.projects && resume.projects.length > 0) {
    score.sectionScores.projects = Math.min(15, resume.projects.length * 5);
    score.strengths.push('Projects section included');
  }

  // Keywords analysis using NLP
  const allText = [
    ...(resume.personalInfo?.summary || ''),
    ...(resume.skills?.map(skill => skill.name).join(' ') || ''),
    ...(resume.experience?.map(exp => exp.description).join(' ') || ''),
    ...(resume.projects?.map(proj => proj.description).join(' ') || '')
  ].join(' ').toLowerCase();

  // Common tech keywords
  const techKeywords = [
    'javascript', 'react', 'node', 'python', 'java', 'c++', 'html', 'css',
    'mongodb', 'sql', 'git', 'aws', 'docker', 'kubernetes',
    'machine learning', 'data structures', 'algorithms', 'api', 'rest',
    'graphql', 'typescript', 'webpack', 'testing', 'agile', 'scrum'
  ];

  const foundKeywords = techKeywords.filter(keyword => allText.includes(keyword));
  score.sectionScores.keywords = Math.min(15, foundKeywords.length * 3);

  // Length analysis
  const totalLength = JSON.stringify(resume).length;
  if (totalLength >= 1000 && totalLength <= 3000) {
    score.sectionScores.length += 10;
  } else if (totalLength < 1000) {
    score.sectionScores.length += 3;
    score.weaknesses.push('Resume appears too short');
    score.suggestions.push('Expand your resume with more details and achievements');
  }

  // Calculate total score
  score.score = Object.values(score.sectionScores).reduce((a, b) => a + b, 0);

  // Generate suggestions based on analysis
  if (score.score < 40) {
    score.suggestions.push('Consider adding more details to your experience and projects');
    score.suggestions.push('Include specific achievements and metrics');
    score.suggestions.push('Add more relevant skills and certifications');
  } else if (score.score >= 70) {
    score.suggestions.push('Strong resume! Consider tailoring it for specific job applications');
    score.suggestions.push('Highlight your most impressive achievements');
  }

  return score;
};

module.exports = router;

// Export utility functions for testing
module.exports.parseResumeText = parseResumeText;
module.exports.calculateATSScore = calculateATSScore;
