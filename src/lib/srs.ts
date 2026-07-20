/* =============================================
   DEUTSCHE MEISTER - SRS Engine (SM-2 Algorithm)
   ============================================= */

import { SRSData, SRSRating } from './types';

const DEFAULT_EASE_FACTOR = 2.5;
const MIN_EASE_FACTOR = 1.3;

export function createInitialSRSData(wordId: string): SRSData {
  return {
    wordId,
    repetitions: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    interval: 0,
    nextReview: Date.now(),
    lastReview: 0,
    correctCount: 0,
    wrongCount: 0,
  };
}

export function calculateNextInterval(
  current: SRSData,
  rating: SRSRating
): SRSData {
  const now = Date.now();
  let { repetitions, easeFactor, interval } = current;
  
  switch (rating) {
    case 'again':
      // Reset: start over
      repetitions = 0;
      interval = 0;
      break;
      
    case 'hard':
      if (repetitions === 0) {
        interval = 1; // 1 day
      } else if (repetitions === 1) {
        interval = 6; // 6 days
      } else {
        interval = Math.round(interval * 1.2);
      }
      repetitions += 1;
      break;
      
    case 'good':
      if (repetitions === 0) {
        interval = 1; // 1 day
      } else if (repetitions === 1) {
        interval = 6; // 6 days
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions += 1;
      break;
      
    case 'easy':
      if (repetitions === 0) {
        interval = 4; // 4 days
      } else if (repetitions === 1) {
        interval = 10; // 10 days
      } else {
        interval = Math.round(interval * easeFactor * 1.3);
      }
      repetitions += 1;
      break;
  }

  // Update ease factor based on rating
  const q = ratingToQuality(rating);
  easeFactor = Math.max(MIN_EASE_FACTOR, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  const nextReview = now + interval * 24 * 60 * 60 * 1000;

  return {
    ...current,
    repetitions,
    easeFactor,
    interval,
    nextReview,
    lastReview: now,
    correctCount: rating !== 'again' ? current.correctCount + 1 : current.correctCount,
    wrongCount: rating === 'again' ? current.wrongCount + 1 : current.wrongCount,
  };
}

function ratingToQuality(rating: SRSRating): number {
  switch (rating) {
    case 'again': return 0;
    case 'hard': return 3;
    case 'good': return 4;
    case 'easy': return 5;
  }
}

export function isDue(srsData: SRSData, now: number = Date.now()): boolean {
  return srsData.nextReview <= now;
}

export function getDueCount(srsMap: Map<string, SRSData>, now: number = Date.now()): number {
  let count = 0;
  for (const data of srsMap.values()) {
    if (isDue(data, now)) count++;
  }
  return count;
}

export function getOverdueCount(srsMap: Map<string, SRSData>, now: number = Date.now()): number {
  let count = 0;
  for (const data of srsMap.values()) {
    if (data.nextReview < now - 24 * 60 * 60 * 1000) count++;
  }
  return count;
}

export function getNewCardsCount(
  srsMap: Map<string, SRSData>,
  allWords: string[],
  limit: number
): number {
  const learned = new Set(srsMap.keys());
  const newWords = allWords.filter(id => !learned.has(id));
  return Math.min(newWords.length, limit);
}

export function getSRSStats(srsMap: Map<string, SRSData>): {
  total: number;
  newCards: number;
  learning: number;
  review: number;
  mature: number;
  dueToday: number;
} {
  const now = Date.now();
  let newCards = 0, learning = 0, review = 0, mature = 0, dueToday = 0;

  for (const data of srsMap.values()) {
    if (data.repetitions === 0 && data.interval === 0) {
      newCards++;
    } else if (data.repetitions < 2) {
      learning++;
    } else if (data.interval >= 21) {
      mature++;
    } else {
      review++;
    }
    
    if (isDue(data, now)) dueToday++;
  }

  return {
    total: srsMap.size,
    newCards,
    learning,
    review,
    mature,
    dueToday,
  };
}

export function getNextReviewDate(srsData: SRSData): Date {
  return new Date(srsData.nextReview);
}

export function getIntervalText(interval: number): string {
  if (interval === 0) return 'Yeni';
  if (interval < 1) return 'Bugün';
  if (interval === 1) return '1 gün';
  if (interval < 7) return `${interval} gün`;
  if (interval < 30) return `${Math.round(interval / 7)} hafta`;
  if (interval < 365) return `${Math.round(interval / 30)} ay`;
  return `${Math.round(interval / 365)} yıl`;
}

export function getMemoryStrength(srsData: SRSData): number {
  // 0-100 scale based on interval and ease factor
  const now = Date.now();
  const daysSinceReview = (now - srsData.lastReview) / (24 * 60 * 60 * 1000);
  
  if (srsData.repetitions === 0) return 0;
  
  const expectedRetention = Math.exp(-daysSinceReview / (srsData.interval / 9));
  return Math.round(expectedRetention * 100);
}

export function filterDueCards(
  srsMap: Map<string, SRSData>,
  allWordIds: string[]
): string[] {
  const now = Date.now();
  return allWordIds
    .filter(id => {
      const data = srsMap.get(id);
      if (!data) return true; // New card
      return isDue(data, now);
    })
    .sort((a, b) => {
      const dataA = srsMap.get(a);
      const dataB = srsMap.get(b);
      if (!dataA && !dataB) return 0;
      if (!dataA) return -1; // New cards first
      if (!dataB) return 1;
      return dataA.nextReview - dataB.nextReview; // Most overdue first
    });
}

export function exportSRSData(srsMap: Map<string, SRSData>): string {
  const data = Array.from(srsMap.entries());
  return JSON.stringify(data);
}

export function importSRSData(json: string): Map<string, SRSData> {
  try {
    const data = JSON.parse(json);
    return new Map(data);
  } catch {
    return new Map();
  }
}