'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useProgress } from '@/hooks/useProgress';

interface QuizQuestion {
  question: string;
  answer: string;
  options: string[];
  explanation: string;
}

interface Quiz {
  id: string;
  title: string;
  level: string;
  mode: string;
  questions: QuizQuestion[];
}

export default function QuizPlayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);

  const { recordQuizCompleted, checkAchievements, isLoaded } = useProgress();

  useEffect(() => {
    fetch(`/api/quizzes/${id}`)
      .then(res => res.json())
      .then(data => {
        setQuiz(data.quiz);
        setLoading(false);
      })
      .catch(console.error);
  }, [id]);

  if (loading || !isLoaded) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="text-5xl mb-4">❓</div>
        <h1 className="text-3xl font-bold mb-4">Quiz not found</h1>
        <Link href="/quiz" className="text-primary hover:underline">Go back to quizzes</Link>
      </div>
    );
  }

  if (isFinished) {
    const percentage = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center animate-fade-in">
        <div className="glass p-10 rounded-3xl border border-border">
          <div className="text-6xl mb-6">{percentage >= 80 ? '🏆' : percentage >= 50 ? '👍' : '💪'}</div>
          <h1 className="text-4xl font-extrabold mb-4">Quiz Completed!</h1>
          <p className="text-xl mb-4">You scored <span className="text-primary font-bold">{score}</span> out of {quiz.questions.length} ({percentage}%)</p>
          
          {xpEarned > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-semibold mb-6">
              <span>⚡</span>
              <span>+{xpEarned} XP earned!</span>
            </div>
          )}

          <div className="w-full bg-border rounded-full h-4 mb-8 overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 rounded-full ${percentage >= 80 ? 'bg-green-500' : percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="flex justify-center gap-4">
            <button onClick={() => {
              setCurrentQuestion(0);
              setScore(0);
              setIsFinished(false);
              setSelectedOption(null);
              setIsAnswered(false);
              setXpEarned(0);
            }} className="px-6 py-3 rounded-full glass border border-border hover:bg-card transition-colors cursor-pointer font-medium">
              Try Again
            </button>
            <Link href="/quiz" className="px-6 py-3 rounded-full bg-primary text-white hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20 font-medium">
              More Quizzes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];

  const handleOptionClick = (option: string) => {
    if (isAnswered) return;

    setSelectedOption(option);
    setIsAnswered(true);

    if (option === question.answer) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(c => c + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      // Quiz finished — record progress
      const finalScore = selectedOption === question.answer ? score + 1 : score;
      // Note: score state hasn't updated yet for the last question, so we compute manually
      const earned = recordQuizCompleted(finalScore, quiz.questions.length);
      setXpEarned(earned);
      checkAchievements();
      setIsFinished(true);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 w-full animate-fade-in">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{quiz.title}</h1>
          <p className="text-foreground/60 text-sm">Question {currentQuestion + 1} of {quiz.questions.length}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-2 py-1 text-xs font-bold rounded-md ${
            quiz.level === 'A1' ? 'bg-green-500/10 text-green-500' :
            quiz.level === 'A2' ? 'bg-blue-500/10 text-blue-500' :
            quiz.level === 'B1' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' :
            'bg-red-500/10 text-red-500'
          }`}>
            {quiz.level}
          </span>
          <div className="text-xl font-bold text-primary">
            {score}/{currentQuestion + (isAnswered ? 1 : 0)}
          </div>
        </div>
      </div>

      <div className="w-full bg-border rounded-full h-2 mb-8">
        <div
          className="bg-primary h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
        ></div>
      </div>

      <div className="glass p-8 rounded-3xl border border-border mb-8 shadow-xl">
        <h2 className="text-2xl md:text-3xl font-semibold mb-8 text-center">{question.question}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((option: string, idx: number) => {
            let btnClass = "p-4 rounded-xl border text-lg font-medium transition-all text-left w-full cursor-pointer ";

            if (!isAnswered) {
              btnClass += "border-border hover:border-primary hover:bg-primary/5 bg-card";
            } else {
              if (option === question.answer) {
                btnClass += "border-green-500 bg-green-500/10 text-green-600 dark:text-green-400";
              } else if (option === selectedOption) {
                btnClass += "border-red-500 bg-red-500/10 text-red-600 dark:text-red-400";
              } else {
                btnClass += "border-border bg-card opacity-50";
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionClick(option)}
                disabled={isAnswered}
                className={btnClass}
              >
                <span className="text-foreground/40 mr-2 font-bold">{String.fromCharCode(65 + idx)}.</span>
                {option}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-8 pt-6 border-t border-border animate-fade-in text-center">
            <p className="text-lg mb-6">
              {selectedOption === question.answer ? (
                <span className="text-green-500 font-bold">✅ Richtig! (Correct!)</span>
              ) : (
                <span className="text-red-500 font-bold">❌ Falsch. (Wrong.) — Answer: {question.answer}</span>
              )}
            </p>
            {question.explanation && (
              <p className="text-foreground/80 mb-6">{question.explanation}</p>
            )}

            <button
              onClick={nextQuestion}
              className="px-8 py-3 bg-foreground text-background rounded-full font-bold hover:opacity-90 transition-opacity cursor-pointer"
            >
              {currentQuestion < quiz.questions.length - 1 ? 'Next Question →' : 'See Results 🏆'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
