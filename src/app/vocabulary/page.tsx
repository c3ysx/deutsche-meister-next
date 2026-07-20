'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Word, Level, WordCategory } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/constants';
import { speakGerman } from '@/lib/speech';

const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2'];

export default function VocabularyPage() {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalWords, setTotalWords] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<Level | ''>('');
  const [selectedCategory, setSelectedCategory] = useState<WordCategory | ''>('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  const fetchWords = useCallback(async (p: number, s: string, level: string, category: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p), limit: '50' });
      if (s) params.set('search', s);
      if (level) params.set('level', level);
      if (category) params.set('category', category);

      const res = await fetch(`/api/words?${params.toString()}`);
      const data = await res.json();
      setWords(data.words || []);
      setTotalPages(data.pagination.totalPages);
      setTotalWords(data.pagination.total);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWords(page, search, selectedLevel, selectedCategory);
  }, [page, search, selectedLevel, selectedCategory, fetchWords]);

  const handleSearch = (value: string) => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setSearch(value);
      setPage(1);
    }, 300);
  };

  const handleSpeak = async (word: string, wordId: string) => {
    try {
      setSpeakingId(wordId);
      await speakGerman(word);
    } catch {
      // Speech not available
    } finally {
      setSpeakingId(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl animate-fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Vocabulary Database</h1>
        <p className="text-foreground/70">Browsing through {totalWords.toLocaleString()} carefully curated words.</p>
      </div>

      {/* Search & Filters */}
      <div className="glass p-4 rounded-2xl border border-border mb-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40 text-lg">🔍</span>
          <input
            type="text"
            placeholder="Search words (German or Turkish)..."
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition-all text-foreground placeholder:text-foreground/40"
          />
        </div>
        <select
          value={selectedLevel}
          onChange={(e) => { setSelectedLevel(e.target.value as Level | ''); setPage(1); }}
          className="px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none cursor-pointer text-foreground"
        >
          <option value="">All Levels</option>
          {LEVELS.map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <select
          value={selectedCategory}
          onChange={(e) => { setSelectedCategory(e.target.value as WordCategory | ''); setPage(1); }}
          className="px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none cursor-pointer text-foreground"
        >
          <option value="">All Categories</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {loading && words.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-40 rounded-xl" />
          ))}
        </div>
      ) : words.length === 0 ? (
        <div className="text-center py-20 glass rounded-2xl border border-border">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-xl font-bold mb-2">No words found</h3>
          <p className="text-foreground/60">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {words.map((word) => (
              <div key={word.id} className="glass p-5 rounded-xl border border-border hover:border-primary/50 transition-all hover:-translate-y-0.5 flex flex-col group">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold group-hover:text-primary transition-colors flex items-center gap-2">
                      {word.gender && <span className="text-sm font-normal opacity-70">{word.gender}</span>}
                      <span className="truncate">{word.de}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleSpeak(word.de, word.id); }}
                        className={`text-base opacity-60 hover:opacity-100 transition-opacity cursor-pointer flex-shrink-0 ${speakingId === word.id ? 'animate-pulse text-primary opacity-100' : ''}`}
                        title="Listen to pronunciation"
                      >
                        🔊
                      </button>
                    </h3>
                    <p className="text-lg text-foreground/80">{word.tr}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-md flex-shrink-0 ml-2 ${
                    word.level === 'A1' ? 'bg-green-500/10 text-green-600 dark:text-green-400' :
                    word.level === 'A2' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                    word.level === 'B1' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' :
                    'bg-red-500/10 text-red-600 dark:text-red-400'
                  }`}>
                    {word.level}
                  </span>
                </div>
                {word.plural && (
                  <p className="text-sm text-foreground/60 mb-2">Plural: {word.plural}</p>
                )}
                {word.examples && word.examples.length > 0 && (
                  <div className="mt-auto pt-3 border-t border-border/50 text-sm">
                    <p className="italic text-foreground/80">&quot;{word.examples[0][0]}&quot;</p>
                    <p className="text-foreground/60">&quot;{word.examples[0][1]}&quot;</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-center items-center gap-4 py-4">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="px-5 py-2.5 rounded-xl bg-card border border-border disabled:opacity-40 hover:bg-primary/5 hover:border-primary/30 transition-all cursor-pointer font-medium"
            >
              ← Previous
            </button>
            <span className="font-medium text-foreground/70">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-5 py-2.5 rounded-xl bg-card border border-border disabled:opacity-40 hover:bg-primary/5 hover:border-primary/30 transition-all cursor-pointer font-medium"
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
