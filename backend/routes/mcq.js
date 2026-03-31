const express = require('express');
const router = express.Router();
const axios = require('axios');
const MCQ = require('../models/MCQ');
const Quiz = require('../models/Quiz');
const Topic = require('../models/Topic');
const auth = require('../middleware/auth');

// CSE subjects for MCQ generation
const CSE_SUBJECTS = [
  'DBMS', 'Operating Systems', 'Computer Networks', 'Data Structures and Algorithms',
  'Object Oriented Programming', 'Computer Organization', 'Discrete Mathematics',
  'Theory of Computation', 'Compiler Design', 'Software Engineering'
];

/**
 * Generate MCQs dynamically using Ollama (local LLM)
 * POST /api/mcq/generate-mcqs
 * Body: { subject, difficulty, count }
 * Requires Ollama running locally with a model (e.g. llama3.2, qwen2.5, mistral)
 */
router.post('/generate-mcqs', auth, async (req, res) => {
  try {
    const { subject, difficulty = 'medium', count = 20 } = req.body;

    if (!subject || !subject.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Subject is required'
      });
    }

    const numQuestions = Math.min(Math.max(parseInt(count) || 20, 5), 30); // 5-30 range
    const validDifficulty = ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium';

    const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    const ollamaModel = process.env.OLLAMA_MODEL || 'llama3.2';

    const prompt = `You are an expert in creating placement-level multiple choice questions for ${subject}.

Generate exactly ${numQuestions} unique MCQ questions for ${subject} at ${validDifficulty} difficulty level.
Each question must be different and non-repetitive. Randomize the position of the correct answer (it can be A, B, C, or D).

CRITICAL: Return ONLY valid JSON that exactly matches the schema. No markdown, no prose.

Strict output format:
[
  {
    "question": "Question text here?",
    "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
    "answer": "Exact text of correct option (must match one of the options exactly)",
    "explanation": "Brief explanation of why this is correct"
  }
]

Generate ${numQuestions} questions now:`;

    const response = await axios.post(
      `${ollamaUrl}/api/chat`,
      {
        model: ollamaModel,
        messages: [{ role: 'user', content: prompt }],
        stream: false,
        format: {
          type: 'array',
          minItems: numQuestions,
          items: {
            type: 'object',
            required: ['question', 'options', 'answer', 'explanation'],
            properties: {
              question: { type: 'string' },
              options: {
                type: 'array',
                minItems: 4,
                maxItems: 4,
                items: { type: 'string' }
              },
              answer: { type: 'string' },
              explanation: { type: 'string' }
            }
          }
        },
        options: { temperature: 0.4 }
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 120000 // 2 min - local models can be slower
      }
    );

    let rawContent = response.data?.message?.content || '';
    if (!rawContent) {
      return res.status(500).json({
        success: false,
        message: 'Empty response from AI. Please try again.'
      });
    }

    // Parse with strict path first, then robust fallback extraction.
    let questions;
    try {
      questions = JSON.parse(rawContent);
    } catch (_firstErr) {
      const cleaned = rawContent
        .replace(/```json\s?/gi, '')
        .replace(/```\s?/g, '')
        .trim();
      const start = cleaned.indexOf('[');
      const end = cleaned.lastIndexOf(']');
      if (start === -1 || end === -1 || end <= start) {
        return res.status(500).json({
          success: false,
          message: 'Failed to parse AI response. Please try again.'
        });
      }
      const extracted = cleaned.slice(start, end + 1);
      try {
        questions = JSON.parse(extracted);
      } catch (parseErr) {
        console.error('MCQ parse error:', parseErr, 'Raw snippet:', rawContent.slice(0, 200));
        return res.status(500).json({
          success: false,
          message: 'Failed to parse AI response. Please try again.'
        });
      }
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(500).json({
        success: false,
        message: 'No valid questions generated. Please try again.'
      });
    }

    // Normalize and validate questions, prevent duplicates
    const seenQuestions = new Set();
    let normalizedMcqs = questions
      .filter(q => q && q.question && Array.isArray(q.options) && q.options.length >= 4)
      .map(q => {
        const questionText = String(q.question).trim();
        if (seenQuestions.has(questionText.toLowerCase())) return null;
        seenQuestions.add(questionText.toLowerCase());

        const options = q.options.slice(0, 4).map(o => String(o).trim());
        const answerText = String(q.answer || '').trim();
        let correctIndex = options.findIndex(o => o === answerText);
        if (correctIndex === -1) {
          correctIndex = options.findIndex(o => o.toLowerCase() === answerText.toLowerCase());
        }
        if (correctIndex === -1) correctIndex = 0;

        return {
          question: questionText,
          options,
          correctAnswer: correctIndex,
          explanation: (q.explanation || '').trim(),
          difficulty: validDifficulty
        };
      })
      .filter(Boolean);

    // Guarantee requested count whenever possible.
    if (normalizedMcqs.length > numQuestions) {
      normalizedMcqs = normalizedMcqs.slice(0, numQuestions);
    }

    if (normalizedMcqs.length === 0) {
      return res.status(500).json({
        success: false,
        message: 'Could not parse valid questions. Please try again.'
      });
    }

    res.json({
      success: true,
      mcqs: normalizedMcqs,
      count: normalizedMcqs.length
    });
  } catch (error) {
    console.error('Generate MCQs error:', error.response?.data || error.message);
    const status = error.response?.status || 500;
    let message = error.response?.data?.error || error.message || 'Failed to generate MCQs';
    if (error.code === 'ECONNREFUSED') {
      message = 'Cannot connect to Ollama. Ensure Ollama is running (ollama serve) and a model is pulled (e.g. ollama pull llama3.2)';
    } else if (typeof message === 'object') {
      message = message.message || JSON.stringify(message);
    }
    res.status(status).json({
      success: false,
      message
    });
  }
});

// Get MCQs with filtering
router.get('/', auth, async (req, res) => {
  try {
    const {
      search,
      topic,
      difficulty,
      page = 1,
      limit = 20
    } = req.query;

    let query = { isActive: true };
    
    if (search) {
      query.$or = [
        { question: { $regex: search, $options: 'i' } },
        { explanation: { $regex: search, $options: 'i' } },
        { tags: { $in: search } }
      ];
    }

    if (topic) {
      query.topic = topic;
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    const mcqs = await MCQ.find(query)
      .populate('topic', 'name')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MCQ.countDocuments(query);

    res.json({
      success: true,
      mcqs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get MCQs for a specific topic
router.get('/topic/:topicId', auth, async (req, res) => {
  try {
    const mcqs = await MCQ.find({ 
      topic: req.params.topicId,
      isActive: true 
    })
      .populate('topic', 'name')
      .populate('createdBy', 'name email')
      .sort({ difficulty: 1, createdAt: -1 });

    res.json({
      success: true,
      mcqs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create new MCQ
router.post('/', auth, async (req, res) => {
  try {
    const {
      topic,
      question,
      options,
      correctAnswer,
      explanation,
      difficulty,
      timeLimit,
      tags
    } = req.body;

    const mcq = new MCQ({
      topic,
      question,
      options: options.split(',').map(opt => opt.trim()),
      correctAnswer,
      explanation,
      difficulty,
      timeLimit,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      createdBy: req.user.id
    });

    await mcq.save();

    res.status(201).json({
      success: true,
      mcq
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update MCQ
router.put('/:id', auth, async (req, res) => {
  try {
    const mcq = await MCQ.findById(req.params.id);
    
    if (!mcq) {
      return res.status(404).json({
        success: false,
        message: 'MCQ not found'
      });
    }

    const {
      topic,
      question,
      options,
      correctAnswer,
      explanation,
      difficulty,
      timeLimit,
      tags
    } = req.body;

    if (topic) mcq.topic = topic;
    if (question) mcq.question = question;
    if (options) mcq.options = options.split(',').map(opt => opt.trim());
    if (correctAnswer) mcq.correctAnswer = correctAnswer;
    if (explanation) mcq.explanation = explanation;
    if (difficulty) mcq.difficulty = difficulty;
    if (timeLimit) mcq.timeLimit = timeLimit;
    if (tags) mcq.tags = tags.split(',').map(tag => tag.trim());

    await mcq.save();

    res.json({
      success: true,
      mcq
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete MCQ
router.delete('/:id', auth, async (req, res) => {
  try {
    const mcq = await MCQ.findById(req.params.id);
    
    if (!mcq) {
      return res.status(404).json({
        success: false,
        message: 'MCQ not found'
      });
    }

    await MCQ.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'MCQ deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all quizzes
router.get('/quizzes', auth, async (req, res) => {
  try {
    const {
      search,
      topic,
      page = 1,
      limit = 10
    } = req.query;

    let query = { isActive: true };
    
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    if (topic) {
      query.topic = topic;
    }

    const quizzes = await Quiz.find(query)
      .populate('topic', 'name')
      .populate('createdBy', 'name email')
      .populate('questions')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Quiz.countDocuments(query);

    res.json({
      success: true,
      quizzes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create new quiz
router.post('/quizzes', auth, async (req, res) => {
  try {
    const {
      title,
      description,
      topic,
      timeLimit,
      passingScore,
      questions,
      instructions,
      isRandomized
    } = req.body;

    const quiz = new Quiz({
      title,
      description,
      topic,
      timeLimit,
      passingScore,
      questions: questions || [],
      instructions,
      isRandomized: isRandomized !== undefined ? isRandomized : true,
      createdBy: req.user.id
    });

    await quiz.save();

    res.status(201).json({
      success: true,
      quiz
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get user's quiz attempt history (includes both static and dynamic quizzes)
router.get('/quizzes/attempts', auth, async (req, res) => {
  try {
    const QuizAttempt = require('../models/QuizAttempt');
    const attempts = await QuizAttempt.find({ user: req.user.id })
      .populate('quiz', 'title')
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    res.json({ success: true, attempts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Save dynamic quiz attempt (AI-generated MCQs)
router.post('/save-attempt', auth, async (req, res) => {
  try {
    const { subject, difficulty, score, totalQuestions, correctAnswers, timeTaken } = req.body;
    const QuizAttempt = require('../models/QuizAttempt');
    const attempt = await QuizAttempt.create({
      user: req.user.id,
      subject: subject || '',
      difficulty: difficulty || 'medium',
      score: Math.min(100, Math.max(0, parseInt(score) || 0)),
      totalQuestions: parseInt(totalQuestions) || 0,
      correctAnswers: parseInt(correctAnswers) || 0,
      passed: (parseInt(score) || 0) >= 70,
      timeTaken: parseInt(timeTaken) || 0
    });
    res.json({ success: true, attempt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Submit quiz attempt
router.post('/quizzes/:id/submit', auth, async (req, res) => {
  try {
    const { answers, timeTaken = 0 } = req.body;

    const quiz = await Quiz.findById(req.params.id).populate('questions');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const totalQuestions = quiz.questions.length;
    const answerDetails = (answers || []).map((selectedAnswer, index) => {
      const question = quiz.questions[index];
      const correct = question && question.correctAnswer === selectedAnswer;
      return { questionIndex: index, selectedAnswer, correct };
    });

    const correctAnswers = answerDetails.filter(a => a.correct).length;
    const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
    const passed = score >= (quiz.passingScore || 70);

    const QuizAttempt = require('../models/QuizAttempt');
    await QuizAttempt.create({
      quiz: quiz._id,
      user: req.user.id,
      score,
      totalQuestions,
      correctAnswers,
      passed,
      timeTaken,
      answers: answerDetails
    });

    res.json({
      success: true,
      results: {
        score,
        totalQuestions,
        correctAnswers,
        passed,
        timeTaken
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
