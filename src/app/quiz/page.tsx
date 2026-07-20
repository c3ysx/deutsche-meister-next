/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface QuizItem {
  id: string;
  title: string;
  description: string;
  level: string;
  mode: string;
  questions: string[];
}

export default function QuizPage() {
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchQuizzes = useCallback(async (pageNum: number, isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const res = await fetch(`/api/quizzes?page=${pageNum}&limit=20`);
      const data = await res.json();
      
      if (data.quizzes) {
        if (isInitial) {
          setQuizzes(data.quizzes);
        } else {
          setQuizzes(prev => [...prev, ...data.quizzes]);
        }
        setHasMore(pageNum < data.pagination.totalPages);
      }
    } catch (e) {
      console.error(e);
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuizzes(1, true);
  }, [fetchQuizzes]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchQuizzes(nextPage, false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-4">Language Quizzes</h1>
        <p className="text-foreground/70 max-w-2xl mx-auto">
          Challenge yourself with our library of 120 diverse quizzes. Ranging from A1 to B2, covering multiple modes like fill-in-the-blank, multiple choice, and more.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="glass p-6 rounded-2xl border border-border flex flex-col group relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
              
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2 py-1 text-xs font-bold rounded-md ${
                  quiz.level === 'A1' ? 'bg-green-500/10 text-green-500' :
                  quiz.level === 'A2' ? 'bg-blue-500/10 text-blue-500' :
                  quiz.level === 'B1' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' :
                  'bg-red-500/10 text-red-500'
                }`}>
                  {quiz.level}
                </span>
                <span className="px-2 py-1 bg-card text-foreground/60 text-xs rounded-md border border-border">
                  {quiz.mode}
                </span>
              </div>
              
              <h3 className="text-xl font-bold mb-2">{quiz.title}</h3>
              <p className="text-sm text-foreground/70 mb-6 flex-1">{quiz.description}</p>
              
              <div className="flex items-center justify-between mt-auto">
                <span className="text-xs font-medium text-foreground/50">
                  {quiz.questions?.length} Questions
                </span>
                <Link 
                  href={`/quiz/${quiz.id}`}
                  className="px-4 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Start Quiz
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {!loading && hasMore && (
        <div className="mt-12 text-center">
          <button 
            onClick={loadMore}
            className="px-6 py-3 rounded-full border border-border hover:bg-card transition-colors font-medium cursor-pointer"
          >
            Load More Quizzes
          </button>
        </div>
      )}
    </div>
  );
}
