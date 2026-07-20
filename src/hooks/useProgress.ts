'use client';

import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS, XP_VALUES, LEVEL_SYSTEM, ACHIEVEMENTS } from '@/lib/constants';
import { SRSData, UnlockedAchievement } from '@/lib/types';
import { getTodayKey } from '@/lib/utils';

export interface ProgressState {
  xp: number;
  streak: number;
  lastDate: string | null;
  learnedWords: number;
  quizzesCompleted: number;
  completedLessons: string[];
  dailyActivity: Record<string, number>;
  unlockedAchievements: UnlockedAchievement[];
  srsData: Record<string, SRSData>;
}

export function useProgress() {
  const [xp, setXp, xpLoaded] = useLocalStorage<number>(STORAGE_KEYS.XP, 0);
  const [streak, setStreak, streakLoaded] = useLocalStorage<number>(STORAGE_KEYS.STREAK, 0);
  const [lastDate, setLastDate, lastDateLoaded] = useLocalStorage<string | null>(STORAGE_KEYS.LAST_DATE, null);
  const [learnedWords, setLearnedWords] = useLocalStorage<number>(STORAGE_KEYS.LEARNED_COUNT, 0);
  const [quizzesCompleted, setQuizzesCompleted] = useLocalStorage<number>(STORAGE_KEYS.QUIZ_COUNT, 0);
  const [completedLessons, setCompletedLessons] = useLocalStorage<string[]>(STORAGE_KEYS.LESSONS, []);
  const [dailyActivity, setDailyActivity] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.ACTIVITY, {});
  const [unlockedAchievements, setUnlockedAchievements] = useLocalStorage<UnlockedAchievement[]>(STORAGE_KEYS.UNLOCKED, []);
  const [srsData, setSrsData] = useLocalStorage<Record<string, SRSData>>(STORAGE_KEYS.SRS_DATA, {});

  const isLoaded = xpLoaded && streakLoaded && lastDateLoaded;

  // Get current level info
  const levelInfo = useMemo(() => {
    let current = LEVEL_SYSTEM[0];
    let next = LEVEL_SYSTEM[1] || LEVEL_SYSTEM[0];

    for (let i = LEVEL_SYSTEM.length - 1; i >= 0; i--) {
      if (xp >= LEVEL_SYSTEM[i].xp) {
        current = LEVEL_SYSTEM[i];
        next = LEVEL_SYSTEM[i + 1] || LEVEL_SYSTEM[i];
        break;
      }
    }

    const currentXP = xp - current.xp;
    const rangeXP = next.xp - current.xp;
    const progress = rangeXP > 0 ? Math.min(100, (currentXP / rangeXP) * 100) : 100;

    return { current, next, progress };
  }, [xp]);

  // Update streak based on today's date
  const checkAndUpdateStreak = useCallback(() => {
    const today = getTodayKey();
    if (lastDate === today) return; // Already active today

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);

    if (lastDate === yesterdayKey) {
      setStreak(s => s + 1);
    } else if (lastDate !== today) {
      setStreak(1);
    }
    setLastDate(today);
  }, [lastDate, setStreak, setLastDate]);

  // Add XP with streak check
  const addXp = useCallback((amount: number) => {
    checkAndUpdateStreak();
    setXp(prev => prev + amount);

    // Track daily activity
    const today = getTodayKey();
    setDailyActivity(prev => ({
      ...prev,
      [today]: (prev[today] || 0) + amount,
    }));
  }, [checkAndUpdateStreak, setXp, setDailyActivity]);

  // Record word learned
  const recordWordLearned = useCallback(() => {
    setLearnedWords(prev => prev + 1);
    addXp(XP_VALUES.WORD_LEARNED);
  }, [setLearnedWords, addXp]);

  // Record quiz completed
  const recordQuizCompleted = useCallback((correct: number, total: number) => {
    setQuizzesCompleted(prev => prev + 1);

    let xpEarned = XP_VALUES.QUIZ_COMPLETE;
    xpEarned += correct * XP_VALUES.QUIZ_CORRECT;
    if (correct === total) xpEarned += XP_VALUES.QUIZ_PERFECT;

    addXp(xpEarned);
    return xpEarned;
  }, [setQuizzesCompleted, addXp]);

  // Update SRS data for a word
  const updateSRS = useCallback((wordId: string, data: SRSData) => {
    setSrsData(prev => ({ ...prev, [wordId]: data }));
  }, [setSrsData]);

  // Check and unlock achievements
  const checkAchievements = useCallback(() => {
    const unlockedIds = new Set(unlockedAchievements.map(a => a.id));
    const newlyUnlocked: UnlockedAchievement[] = [];

    for (const achievement of ACHIEVEMENTS) {
      if (unlockedIds.has(achievement.id)) continue;

      let unlocked = false;
      const condition = achievement.condition;

      if (condition === 'quiz_1' && quizzesCompleted >= 1) unlocked = true;
      if (condition === 'quiz_10' && quizzesCompleted >= 10) unlocked = true;
      if (condition === 'quiz_50' && quizzesCompleted >= 50) unlocked = true;
      if (condition === 'perfect') unlocked = false; // Needs specific quiz result
      if (condition === 'words_10' && learnedWords >= 10) unlocked = true;
      if (condition === 'words_50' && learnedWords >= 50) unlocked = true;
      if (condition === 'words_100' && learnedWords >= 100) unlocked = true;
      if (condition === 'words_250' && learnedWords >= 250) unlocked = true;
      if (condition === 'words_500' && learnedWords >= 500) unlocked = true;
      if (condition === 'words_1000' && learnedWords >= 1000) unlocked = true;
      if (condition === 'streak_3' && streak >= 3) unlocked = true;
      if (condition === 'streak_7' && streak >= 7) unlocked = true;
      if (condition === 'streak_14' && streak >= 14) unlocked = true;
      if (condition === 'streak_30' && streak >= 30) unlocked = true;
      if (condition === 'streak_60' && streak >= 60) unlocked = true;
      if (condition === 'streak_100' && streak >= 100) unlocked = true;
      if (condition === 'xp_500' && xp >= 500) unlocked = true;
      if (condition === 'xp_2000' && xp >= 2000) unlocked = true;
      if (condition === 'xp_5000' && xp >= 5000) unlocked = true;
      if (condition === 'srs_100') {
        const totalReviews = Object.values(srsData).reduce((sum, d) => sum + d.correctCount + d.wrongCount, 0);
        if (totalReviews >= 100) unlocked = true;
      }

      if (unlocked) {
        newlyUnlocked.push({ ...achievement, unlockedAt: Date.now() });
      }
    }

    if (newlyUnlocked.length > 0) {
      setUnlockedAchievements(prev => [...prev, ...newlyUnlocked]);
    }

    return newlyUnlocked;
  }, [unlockedAchievements, quizzesCompleted, learnedWords, streak, xp, srsData, setUnlockedAchievements]);

  // Get SRS stats
  const srsStats = useMemo(() => {
    const entries = Object.values(srsData);
    const now = Date.now();
    let newCards = 0, learning = 0, review = 0, mature = 0, dueToday = 0;

    for (const data of entries) {
      if (data.repetitions === 0 && data.interval === 0) {
        newCards++;
      } else if (data.repetitions < 2) {
        learning++;
      } else if (data.interval >= 21) {
        mature++;
      } else {
        review++;
      }
      if (data.nextReview <= now) dueToday++;
    }

    return { total: entries.length, newCards, learning, review, mature, dueToday };
  }, [srsData]);

  return {
    // State
    xp,
    streak,
    lastDate,
    learnedWords,
    quizzesCompleted,
    completedLessons,
    dailyActivity,
    unlockedAchievements,
    srsData,
    isLoaded,

    // Computed
    levelInfo,
    srsStats,

    // Actions
    addXp,
    recordWordLearned,
    recordQuizCompleted,
    updateSRS,
    checkAchievements,
    checkAndUpdateStreak,
    setCompletedLessons,
  };
}
