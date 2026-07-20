'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Word } from '@/lib/types';
import { SRSRating } from '@/lib/types';
import { createInitialSRSData, calculateNextInterval, getIntervalText } from '@/lib/srs';
import { speakGerman } from '@/lib/speech';
import { useProgress } from '@/hooks/useProgress';

export default function ReviewPage() {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });
  const [speakingFront, setSpeakingFront] = useState(false);

  const { srsData, updateSRS, addXp, recordWordLearned, isLoaded } = useProgress();

  useEffect(() => {
    const randomPage = Math.floor(Math.random() * 200) + 1;
    fetch(`/api/words?page=${randomPage}&limit=10`)
      .then(res => res.json())
      .then(data => {
        setWords(data.words || []);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const handleSpeak = async (text: string) => {
    try {
      setSpeakingFront(true);
      await speakGerman(text);
    } catch {
      // Speech not available
    } finally {
      setSpeakingFront(false);
    }
  };

  const handleRating = useCallback((rating: SRSRating) => {
    if (!words[currentIndex]) return;

    const word = words[currentIndex];
    const currentSRS = srsData[word.id] || createInitialSRSData(word.id);
    const updatedSRS = calculateNextInterval(currentSRS, rating);

    updateSRS(word.id, updatedSRS);

    // Track stats
    const isCorrect = rating !== 'again';
    setSessionStats(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));

    // Award XP based on rating
    if (rating === 'easy') addXp(4);
    else if (rating === 'good') addXp(3);
    else if (rating === 'hard') addXp(2);

    // If first time reviewing this word, count as learned
    if (!srsData[word.id]) {
      recordWordLearned();
    }

    // Move to next card
    if (currentIndex < words.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(c => c + 1), 200);
    } else {
      setIsFinished(true);
    }
  }, [words, currentIndex, srsData, updateSRS, addXp, recordWordLearned]);

  if (loading || !isLoaded) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="text-5xl mb-4">📭</div>
        <h1 className="text-3xl font-bold mb-4">No words to review</h1>
        <Link href="/vocabulary" className="text-primary hover:underline">Go to dictionary</Link>
      </div>
    );
  }

  if (isFinished) {
    const percentage = sessionStats.total > 0 ? Math.round((sessionStats.correct / sessionStats.total) * 100) : 0;
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center animate-fade-in">
        <div className="glass p-10 rounded-3xl border border-border">
          <div className="text-6xl mb-6">{percentage >= 80 ? '🏆' : percentage >= 50 ? '👍' : '💪'}</div>
          <h1 className="text-4xl font-extrabold mb-4">Review Complete!</h1>
          <p className="text-xl mb-2">
            You reviewed <span className="text-primary font-bold">{sessionStats.total}</span> words
          </p>
          <p className="text-lg text-foreground/70 mb-8">
            Accuracy: <span className="font-semibold">{percentage}%</span> ({sessionStats.correct}/{sessionStats.total} correct)
          </p>

          <div className="w-full bg-border rounded-full h-3 mb-8 overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 rounded-full ${percentage >= 80 ? 'bg-green-500' : percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="flex justify-center gap-4">
            <button onClick={() => window.location.reload()} className="px-6 py-3 rounded-full glass border border-border hover:bg-card transition-colors cursor-pointer font-medium">
              Review More
            </button>
            <Link href="/vocabulary" className="px-6 py-3 rounded-full bg-primary text-white hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20 font-medium">
              Vocabulary List
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const word = words[currentIndex];
  const currentWordSRS = srsData[word.id];

  // Calculate next intervals for preview
  const previewIntervals = {
    again: getIntervalText(0),
    hard: getIntervalText(currentWordSRS ? Math.round((currentWordSRS.interval || 1) * 1.2) : 1),
    good: getIntervalText(currentWordSRS ? Math.round((currentWordSRS.interval || 1) * (currentWordSRS.easeFactor || 2.5)) : 1),
    easy: getIntervalText(currentWordSRS ? Math.round((currentWordSRS.interval || 4) * (currentWordSRS.easeFactor || 2.5) * 1.3) : 4),
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 w-full flex flex-col items-center animate-fade-in">
      <div className="mb-8 w-full flex justify-between items-center">
        <h1 className="text-2xl font-bold">Flashcard Review</h1>
        <span className="text-foreground/60 font-medium">{currentIndex + 1} / {words.length}</span>
      </div>

      <div className="w-full bg-border rounded-full h-2 mb-10">
        <div
          className="bg-primary h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex) / words.length) * 100}%` }}
        ></div>
      </div>

      {/* Flashcard 3D Container */}
      <div className="w-full h-96 perspective-1000" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}>

          {/* Front of Card */}
          <div className="absolute w-full h-full backface-hidden glass rounded-3xl border border-border flex flex-col items-center justify-center p-8 shadow-xl">
            <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-6">
              {word.level} • {word.category}
            </span>
            <h2 className="text-5xl font-bold text-center flex items-center gap-3">
              {word.gender && <span className="text-2xl text-foreground/50">{word.gender}</span>}
              {word.de}
            </h2>
            <button
              onClick={(e) => { e.stopPropagation(); handleSpeak(word.de); }}
              className={`mt-6 text-2xl opacity-60 hover:opacity-100 transition-opacity cursor-pointer ${speakingFront ? 'animate-pulse text-primary opacity-100' : ''}`}
              title="Listen to pronunciation"
            >
              🔊
            </button>
            <p className="mt-4 text-foreground/50 animate-pulse text-sm">Tap to reveal</p>
          </div>

          {/* Back of Card */}
          <div className="absolute w-full h-full backface-hidden glass rounded-3xl border border-border flex flex-col items-center justify-center p-8 shadow-xl rotate-y-180 bg-card">
            <h2 className="text-4xl font-bold mb-6 text-primary">{word.tr}</h2>

            {word.plural && (
              <p className="text-lg text-foreground/70 mb-4">Plural: {word.plural}</p>
            )}

            {word.examples && word.examples.length > 0 && (
              <div className="w-full mt-4 p-4 rounded-xl bg-background/50 border border-border text-center">
                <p className="italic text-foreground mb-2">&quot;{word.examples[0][0]}&quot;</p>
                <p className="text-foreground/60 text-sm">&quot;{word.examples[0][1]}&quot;</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SRS Controls with interval preview */}
      <div className={`mt-10 w-full grid grid-cols-4 gap-3 transition-opacity duration-300 ${isFlipped ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
        <button onClick={() => handleRating('again')} className="py-4 rounded-xl font-bold border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors cursor-pointer flex flex-col items-center gap-1">
          <span>Again</span>
          <span className="text-xs font-normal opacity-70">{previewIntervals.again}</span>
        </button>
        <button onClick={() => handleRating('hard')} className="py-4 rounded-xl font-bold border border-orange-500/30 bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 transition-colors cursor-pointer flex flex-col items-center gap-1">
          <span>Hard</span>
          <span className="text-xs font-normal opacity-70">{previewIntervals.hard}</span>
        </button>
        <button onClick={() => handleRating('good')} className="py-4 rounded-xl font-bold border border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-500/20 transition-colors cursor-pointer flex flex-col items-center gap-1">
          <span>Good</span>
          <span className="text-xs font-normal opacity-70">{previewIntervals.good}</span>
        </button>
        <button onClick={() => handleRating('easy')} className="py-4 rounded-xl font-bold border border-green-500/30 bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors cursor-pointer flex flex-col items-center gap-1">
          <span>Easy</span>
          <span className="text-xs font-normal opacity-70">{previewIntervals.easy}</span>
        </button>
      </div>

      {/* Global CSS extension for 3D transforms */}
      <style dangerouslySetInnerHTML={{__html: `
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}} />
    </div>
  );
}
