import React, { useState, useEffect } from 'react';
import { RotateCcw, Share2, CheckCircle, XCircle, LogOut, BarChart3, Trash2, Clock } from 'lucide-react';

export default function QuizApp() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [answered, setAnswered] = useState(false);
  const [participantName, setParticipantName] = useState('');
  const [quizStarted, setQuizStarted] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [allScores, setAllScores] = useState(() => {
    const saved = localStorage.getItem('quizScores');
    return saved ? JSON.parse(saved) : [];
  });
  const [timeLeft, setTimeLeft] = useState(60);

  const questions = [
    {
      question: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Madrid"],
      correct: 2
    },
    {
      question: "Which planet is the largest in our solar system?",
      options: ["Saturn", "Jupiter", "Neptune", "Uranus"],
      correct: 1
    },
    {
      question: "Who painted the Mona Lisa?",
      options: ["Vincent van Gogh", "Leonardo da Vinci", "Pablo Picasso", "Michelangelo"],
      correct: 1
    },
    {
      question: "What is the smallest country in the world?",
      options: ["Monaco", "Liechtenstein", "Vatican City", "San Marino"],
      correct: 2
    },
    {
      question: "In what year did the Titanic sink?",
      options: ["1912", "1915", "1920", "1905"],
      correct: 0
    }
  ];

  // Timer effect
  useEffect(() => {
    if (!quizStarted || showScore) return;

    if (timeLeft <= 0) {
      handleQuizComplete();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, quizStarted, showScore]);

  // Reset timer when quiz starts
  useEffect(() => {
    if (quizStarted && !showScore) {
      setTimeLeft(60);
    }
  }, [quizStarted]);

  const handleAnswerClick = (index) => {
    if (answered) return;

    setSelectedAnswers({ ...selectedAnswers, [currentQuestion]: index });
    setAnswered(true);

    if (index === questions[currentQuestion].correct) {
      setScore(score + 1);
    }

    setTimeout(() => {
      const nextQuestion = currentQuestion + 1;
      if (nextQuestion < questions.length) {
        setCurrentQuestion(nextQuestion);
        setAnswered(false);
      } else {
        handleQuizComplete();
      }
    }, 1000);
  };

  const startQuiz = (name) => {
    if (name.trim()) {
      setParticipantName(name);
      setQuizStarted(true);
    }
  };

  const saveScore = () => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === undefined) {
        unanswered++;
      } else if (selectedAnswers[idx] === q.correct) {
        correct++;
      } else {
        wrong++;
      }
    });

    const newScore = {
      id: Date.now(),
      name: participantName,
      score: score,
      percentage: Math.round((score / questions.length) * 100),
      correct: correct,
      wrong: wrong,
      unanswered: unanswered,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString()
    };
    
    const updated = [...allScores, newScore];
    setAllScores(updated);
    localStorage.setItem('quizScores', JSON.stringify(updated));
  };

  const handleQuizComplete = () => {
    saveScore();
    setShowScore(true);
  };

  const handleLogout = () => {
    setParticipantName('');
    setQuizStarted(false);
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setSelectedAnswers({});
    setAnswered(false);
  };

  const handleAdminLogin = (password) => {
    if (password === 'admin123') {
      setAdminAuthenticated(true);
      setAdminPassword('');
    } else {
      alert('Incorrect password');
    }
  };

  const deleteScore = (id) => {
    if (window.confirm('Delete this score?')) {
      const updated = allScores.filter(s => s.id !== id);
      setAllScores(updated);
      localStorage.setItem('quizScores', JSON.stringify(updated));
    }
  };

  const clearAllScores = () => {
    if (window.confirm('Delete all scores? This cannot be undone.')) {
      setAllScores([]);
      localStorage.setItem('quizScores', JSON.stringify([]));
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setSelectedAnswers({});
    setAnswered(false);
  };

  const shareQuiz = () => {
    const text = `I just took the General Knowledge Quiz! I scored ${score} out of ${questions.length}. Can you beat my score?`;
    if (navigator.share) {
      navigator.share({
        title: "General Knowledge Quiz",
        text: text,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Quiz link copied to clipboard!\n\n" + text);
    }
  };

  const percentage = Math.round((score / questions.length) * 100);
  const passed = percentage >= 70;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4 font-sans">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 opacity-5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-500 opacity-5 rounded-full blur-3xl"></div>

      {/* Admin Panel Button */}
      <button
        onClick={() => setShowAdminPanel(!showAdminPanel)}
        className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-200 transition-colors z-20"
        title="Admin Panel"
      >
        <BarChart3 size={24} />
      </button>

      <div className="w-full max-w-2xl relative z-10">
        {showAdminPanel ? (
          // ADMIN PANEL
          adminAuthenticated ? (
            <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-8 md:p-12 backdrop-blur">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-white">Admin Dashboard</h2>
                <button
                  onClick={() => {
                    setShowAdminPanel(false);
                    setAdminAuthenticated(false);
                  }}
                  className="text-slate-400 hover:text-white transition-colors text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="mb-6 p-4 bg-slate-700 bg-opacity-50 rounded-lg">
                <p className="text-slate-300">Total Participants: <span className="font-bold text-emerald-400">{allScores.length}</span></p>
                {allScores.length > 0 && (
                  <p className="text-slate-300 mt-2">
                    Average Score: <span className="font-bold text-blue-400">
                      {(allScores.reduce((acc, s) => acc + s.percentage, 0) / allScores.length).toFixed(1)}%
                    </span>
                  </p>
                )}
              </div>

              <div className="max-h-96 overflow-y-auto mb-6">
                {allScores.length > 0 ? (
                  <div className="space-y-3">
                    {allScores.sort((a, b) => b.score - a.score).map((record) => (
                      <div key={record.id} className="bg-slate-700 p-4 rounded-lg">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <p className="font-semibold text-white">{record.name}</p>
                            <p className="text-sm text-slate-400">{record.date} at {record.time}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-emerald-400">{record.score}/{questions.length}</p>
                            <p className={`text-sm font-medium ${record.percentage >= 70 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                              {record.percentage}%
                            </p>
                          </div>
                          <button
                            onClick={() => deleteScore(record.id)}
                            className="p-2 text-red-400 hover:bg-red-400 hover:bg-opacity-20 rounded transition-colors ml-2"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="bg-slate-600 p-2 rounded text-center">
                            <p className="text-emerald-400 font-bold">{record.correct}</p>
                            <p className="text-slate-300">Correct</p>
                          </div>
                          <div className="bg-slate-600 p-2 rounded text-center">
                            <p className="text-red-400 font-bold">{record.wrong}</p>
                            <p className="text-slate-300">Wrong</p>
                          </div>
                          <div className="bg-slate-600 p-2 rounded text-center">
                            <p className="text-yellow-400 font-bold">{record.unanswered}</p>
                            <p className="text-slate-300">Unanswered</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-center py-8">No scores yet</p>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={clearAllScores}
                  disabled={allScores.length === 0}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-xl transition-colors"
                >
                  Clear All Scores
                </button>
                <button
                  onClick={() => {
                    setShowAdminPanel(false);
                    setAdminAuthenticated(false);
                  }}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            // ADMIN LOGIN
            <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-8 md:p-12 backdrop-blur">
              <h2 className="text-2xl font-bold text-white mb-6">Admin Login</h2>
              <input
                type="password"
                placeholder="Enter admin password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin(adminPassword)}
                className="w-full px-4 py-3 rounded-lg bg-slate-700 text-white placeholder-slate-400 border border-slate-600 mb-4 focus:outline-none focus:border-blue-500"
              />
              <div className="flex gap-4">
                <button
                  onClick={() => handleAdminLogin(adminPassword)}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={() => setShowAdminPanel(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
              <p className="text-slate-400 text-sm mt-4 text-center">Default password: admin123</p>
            </div>
          )
        ) : !quizStarted ? (
          // PARTICIPANT NAME SCREEN
          <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-8 md:p-12 backdrop-blur text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">General Knowledge Quiz</h1>
            <p className="text-slate-300 mb-12">Test your knowledge with 5 challenging questions</p>

            <div className="max-w-md mx-auto">
              <label className="block text-left text-white font-semibold mb-3">Your Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                id="participantName"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    startQuiz(e.target.value);
                  }
                }}
                className="w-full px-4 py-4 rounded-xl bg-slate-700 text-white placeholder-slate-400 border-2 border-slate-600 focus:outline-none focus:border-emerald-500 mb-6 transition-colors"
              />
              <button
                onClick={() => {
                  const input = document.getElementById('participantName');
                  startQuiz(input.value);
                }}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 shadow-lg text-lg"
              >
                Start Quiz
              </button>
            </div>

            <div className="mt-8 p-4 bg-blue-500 bg-opacity-10 border border-blue-500 border-opacity-30 rounded-lg">
              <p className="text-blue-300 text-sm">ℹ️ Your name will be recorded with your score</p>
            </div>
          </div>
        ) : !showScore ? (
          // QUIZ SCREEN
          <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-8 md:p-12 backdrop-blur">
            <div className="flex justify-between items-center mb-6">
              <span className="text-sm font-medium text-slate-400">{participantName}</span>
              <div className={`flex items-center gap-2 font-bold text-lg ${
                timeLeft <= 10 ? 'text-red-400' : 'text-emerald-400'
              }`}>
                <Clock size={20} />
                <span>{timeLeft}s</span>
              </div>
              <button
                onClick={handleLogout}
                className="text-slate-400 hover:text-white transition-colors flex items-center gap-2"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>

            {/* Progress bar */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium text-slate-400">Question {currentQuestion + 1} of {questions.length}</span>
                <span className="text-sm font-medium text-emerald-400">{Math.round(((currentQuestion + 1) / questions.length) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-blue-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Question */}
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 leading-tight">
              {questions[currentQuestion].question}
            </h2>

            {/* Answer options */}
            <div className="space-y-3 mb-8">
              {questions[currentQuestion].options.map((option, index) => {
                const isSelected = selectedAnswers[currentQuestion] === index;
                const isCorrect = index === questions[currentQuestion].correct;
                const showResult = answered && isSelected;

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerClick(index)}
                    disabled={answered}
                    className={`w-full p-4 rounded-xl text-left font-medium transition-all duration-300 border-2 ${
                      !answered
                        ? 'border-slate-600 bg-slate-700 hover:bg-slate-600 hover:border-slate-500 text-white cursor-pointer'
                        : isSelected
                        ? isCorrect
                          ? 'border-emerald-500 bg-emerald-500 bg-opacity-20 text-emerald-100'
                          : 'border-red-500 bg-red-500 bg-opacity-20 text-red-100'
                        : isCorrect
                        ? 'border-emerald-500 bg-emerald-500 bg-opacity-10 text-slate-300'
                        : 'border-slate-600 bg-slate-700 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option}</span>
                      {showResult && (
                        isCorrect ? (
                          <CheckCircle size={20} className="text-emerald-400" />
                        ) : (
                          <XCircle size={20} className="text-red-400" />
                        )
                      )}
                      {answered && !isSelected && isCorrect && (
                        <CheckCircle size={20} className="text-emerald-400 opacity-50" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className="text-center text-sm text-slate-400 animate-pulse">
                Moving to next question...
              </div>
            )}
          </div>
        ) : (
          // RESULTS SCREEN
          <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-8 md:p-12 text-center backdrop-blur">
            <p className="text-slate-400 mb-4">Participant: <span className="font-semibold text-white">{participantName}</span></p>

            <div className="mb-8">
              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${
                passed ? 'bg-emerald-500 bg-opacity-20' : 'bg-blue-500 bg-opacity-20'
              }`}>
                <span className={`text-4xl font-bold ${passed ? 'text-emerald-400' : 'text-blue-400'}`}>
                  {percentage}%
                </span>
              </div>

              <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
                {passed ? '🎉 Great Job!' : '📚 Good Effort!'}
              </h2>
              
              <p className="text-xl text-slate-300 mb-2">
                You scored <span className="font-bold text-emerald-400">{score} out of {questions.length}</span>
              </p>

              <p className={`text-lg font-medium ${passed ? 'text-emerald-400' : 'text-blue-400'}`}>
                {passed ? '✓ You passed the quiz!' : 'Keep learning and try again!'}
              </p>
            </div>

            {/* Results breakdown */}
            <div className="bg-slate-700 bg-opacity-50 rounded-xl p-6 mb-8 text-left">
              <h3 className="font-bold text-white mb-4">Your Answers:</h3>
              <div className="space-y-2">
                {questions.map((q, idx) => {
                  const isCorrect = selectedAnswers[idx] === q.correct;
                  return (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-slate-300">Question {idx + 1}</span>
                      <div className="flex items-center gap-2">
                        {isCorrect ? (
                          <>
                            <CheckCircle size={16} className="text-emerald-400" />
                            <span className="text-emerald-400">Correct</span>
                          </>
                        ) : (
                          <>
                            <XCircle size={16} className="text-red-400" />
                            <span className="text-red-400">Incorrect</span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-4 flex-col sm:flex-row">
              <button
                onClick={handleLogout}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
              >
                <RotateCcw size={20} />
                New Participant
              </button>
              <button
                onClick={restartQuiz}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
              >
                <RotateCcw size={20} />
                Retake Quiz
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        {!showAdminPanel && (
          <div className="text-center mt-8 text-slate-400 text-sm">
            <p>General Knowledge Quiz • Passing Score: 70%</p>
          </div>
        )}
      </div>
    </div>
  );
}
