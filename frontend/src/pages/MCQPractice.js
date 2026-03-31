import React, { useState, useEffect } from 'react';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import {
  QuestionMarkCircleIcon,
  ClockIcon,
  CheckCircleIcon,
  XMarkIcon,
  PlayIcon,
  BookOpenIcon,
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

// CSE subjects for dynamic MCQ generation
const CSE_SUBJECTS = [
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'Data Structures and Algorithms',
  'Object Oriented Programming',
  'Computer Organization',
  'Discrete Mathematics',
  'Theory of Computation',
  'Compiler Design',
  'Software Engineering'
];

const MCQPractice = () => {
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState(15);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState(null);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResults, setQuizResults] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [startTime, setStartTime] = useState(null);

  // Timer effect
  useEffect(() => {
    let timer;
    if (quizStarted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [quizStarted, timeLeft]);

  const startQuiz = async () => {
    if (!selectedSubject?.trim()) {
      toast.error('Please select a subject');
      return;
    }

    setGenerating(true);
    setGenerateError(null);

    try {
      const response = await api.post('/api/mcq/generate-mcqs', {
        subject: selectedSubject,
        difficulty: selectedDifficulty,
        count: questionCount
      });

      const mcqs = response.data.mcqs;
      if (!mcqs || mcqs.length === 0) {
        throw new Error('No questions generated');
      }

      setCurrentQuiz(mcqs);
      setCurrentQuestionIndex(0);
      setQuizAnswers({});
      setQuizResults(null);
      setShowResults(false);
      setQuizStarted(true);
      setStartTime(Date.now());
      setTimeLeft(mcqs.length * 45); // 45 seconds per question
    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Failed to generate questions';
      setGenerateError(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const handleRetry = () => {
    setGenerateError(null);
    startQuiz();
  };

  const handleAnswerSelect = (questionIndex, answerIndex) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  const goToQuestion = (index) => {
    if (index >= 0 && index < currentQuiz.length) {
      setCurrentQuestionIndex(index);
    }
  };

  const submitQuiz = async () => {
    const answered = Object.keys(quizAnswers).length;
    if (answered < currentQuiz.length) {
      toast.error(`Please answer all questions (${answered}/${currentQuiz.length} answered)`);
      return;
    }

    let correctAnswers = 0;
    const results = currentQuiz.map((mcq, index) => {
      const isCorrect = mcq.correctAnswer === quizAnswers[index];
      if (isCorrect) correctAnswers++;
      return { ...mcq, userAnswer: quizAnswers[index], isCorrect };
    });

    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    const score = Math.round((correctAnswers / currentQuiz.length) * 100);
    const passed = score >= 70;

    setQuizResults({
      score,
      totalQuestions: currentQuiz.length,
      correctAnswers,
      passed,
      timeTaken,
      results
    });
    setShowResults(true);
    setQuizStarted(false);
    setTimeLeft(0);

    toast.success(`Quiz completed! Score: ${score}%`);

    try {
      await api.post('/api/mcq/save-attempt', {
        subject: selectedSubject,
        difficulty: selectedDifficulty,
        score,
        totalQuestions: currentQuiz.length,
        correctAnswers,
        timeTaken
      });
    } catch (e) {
      // Silently fail - attempt save is optional
    }
  };

  const resetQuiz = () => {
    setCurrentQuiz(null);
    setCurrentQuestionIndex(0);
    setQuizAnswers({});
    setQuizResults(null);
    setShowResults(false);
    setQuizStarted(false);
    setTimeLeft(0);
    setGenerateError(null);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Loading state while generating
  if (generating) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center py-12 px-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-600 border-t-transparent mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Generating your quiz...</h2>
          <p className="text-gray-600">Creating {questionCount} unique {selectedDifficulty} questions for {selectedSubject}. This may take 20-40 seconds.</p>
        </div>
      </div>
    );
  }

  // Quiz setup screen (subject, difficulty, count selection)
  if (!currentQuiz && !showResults) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">MCQ Practice</h1>
            <p className="text-gray-600 mt-2">
              Generate placement-level MCQs using Ollama (local AI). No rate limits, each quiz is unique!
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Start New Quiz</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select a subject</option>
                  {CSE_SUBJECTS.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Number of Questions</label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    {[5, 10, 15, 20, 25, 30].map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>

              {generateError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700 mb-3">{generateError}</p>
                  {generateError.toLowerCase().includes('ollama') && (
                    <p className="text-xs text-red-600 mb-3">
                      Tip: Run <code className="bg-red-100 px-1 rounded">ollama serve</code> and <code className="bg-red-100 px-1 rounded">ollama pull llama3.2</code>
                    </p>
                  )}
                  <button
                    onClick={handleRetry}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <ArrowPathIcon className="w-4 h-4" />
                    Retry
                  </button>
                </div>
              )}

              <button
                onClick={startQuiz}
                disabled={!selectedSubject}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <PlayIcon className="w-5 h-5" />
                Start Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Results screen with correct/incorrect highlighting
  if (showResults && quizResults) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center mb-8">
              <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${
                quizResults.passed ? 'bg-green-100' : 'bg-red-100'
              }`}>
                {quizResults.passed ? (
                  <CheckCircleIcon className="w-10 h-10 text-green-600" />
                ) : (
                  <XMarkIcon className="w-10 h-10 text-red-600" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Quiz {quizResults.passed ? 'Passed!' : 'Completed'}
              </h2>
              <p className="text-gray-600 mt-2">Score: {quizResults.score}%</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{quizResults.score}%</div>
                <div className="text-sm text-gray-600">Score</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-700">{quizResults.correctAnswers}</div>
                <div className="text-sm text-gray-600">Correct</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-700">
                  {quizResults.totalQuestions - quizResults.correctAnswers}
                </div>
                <div className="text-sm text-gray-600">Wrong</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-700">
                  {Math.ceil(quizResults.timeTaken / 60)}m
                </div>
                <div className="text-sm text-gray-600">Time</div>
              </div>
            </div>

            <div className="space-y-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900">Review Answers</h3>
              {quizResults.results.map((item, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${
                    item.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-start gap-2 mb-3">
                    {item.isCorrect ? (
                      <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XMarkIcon className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <p className="font-medium text-gray-900">{index + 1}. {item.question}</p>
                  </div>
                  <div className="space-y-2 ml-7">
                    {item.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className={`px-3 py-2 rounded ${
                          optIdx === item.correctAnswer
                            ? 'bg-green-200 font-medium'
                            : optIdx === item.userAnswer && !item.isCorrect
                            ? 'bg-red-200'
                            : 'bg-white'
                        }`}
                      >
                        {opt}
                        {optIdx === item.correctAnswer && ' ✓'}
                        {optIdx === item.userAnswer && !item.isCorrect && ' ✗ (your answer)'}
                      </div>
                    ))}
                  </div>
                  {item.explanation && (
                    <div className="mt-3 ml-7 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                      <strong>Explanation:</strong> {item.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={resetQuiz}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Start New Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active quiz - one question per view with navigation
  const mcq = currentQuiz[currentQuestionIndex];
  const totalQuestions = currentQuiz.length;
  const answeredCount = Object.keys(quizAnswers).length;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress bar & timer */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <span className="text-sm text-gray-600">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </span>
              <span className="ml-3 text-sm text-gray-500">
                ({answeredCount} answered)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ClockIcon className="w-5 h-5 text-gray-600" />
              <span className="font-mono font-medium">
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all"
              style={{ width: `${((totalQuestions * 45) - timeLeft) / (totalQuestions * 45) * 100}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-1 mt-3">
            {currentQuiz.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToQuestion(idx)}
                className={`w-8 h-8 rounded text-sm font-medium ${
                  idx === currentQuestionIndex
                    ? 'bg-primary-600 text-white'
                    : quizAnswers[idx] !== undefined
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Current question */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getDifficultyColor(mcq.difficulty)}`}>
              {mcq.difficulty}
            </span>
          </div>
          <p className="text-lg font-medium text-gray-900 mb-6">{mcq.question}</p>
          <div className="space-y-3">
            {mcq.options.map((option, optIndex) => (
              <label
                key={optIndex}
                className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                  quizAnswers[currentQuestionIndex] === optIndex
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="mcq-option"
                  checked={quizAnswers[currentQuestionIndex] === optIndex}
                  onChange={() => handleAnswerSelect(currentQuestionIndex, optIndex)}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-gray-800">{option}</span>
              </label>
            ))}
          </div>

          <div className="flex justify-between mt-8">
            <button
              onClick={() => goToQuestion(currentQuestionIndex - 1)}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeftIcon className="w-5 h-5" />
              Previous
            </button>
            {currentQuestionIndex < totalQuestions - 1 ? (
              <button
                onClick={() => goToQuestion(currentQuestionIndex + 1)}
                className="flex items-center gap-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Next
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={submitQuiz}
                disabled={answeredCount < totalQuestions}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MCQPractice;
