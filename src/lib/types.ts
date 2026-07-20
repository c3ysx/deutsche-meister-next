/* =============================================
   DEUTSCHE MEISTER - TypeScript Tipleri
   ============================================= */

export type Level = 'A1' | 'A2' | 'B1' | 'B2';

export type WordCategory = 
  | 'daily' 
  | 'travel' 
  | 'food' 
  | 'business' 
  | 'emotions' 
  | 'education' 
  | 'hobby' 
  | 'shopping' 
  | 'health' 
  | 'media' 
  | 'sports' 
  | 'nature' 
  | 'technology' 
  | 'culture' 
  | 'admin';

export type Gender = 'der' | 'die' | 'das';

export type QuizMode = 
  | 'multiple-choice' 
  | 'fill-blank' 
  | 'matching' 
  | 'article' 
  | 'writing' 
  | 'listening' 
  | 'sentence-building' 
  | 'speed-reading';

export type SRSRating = 'again' | 'hard' | 'good' | 'easy';

export type Section = 'home' | 'vocabulary' | 'grammar' | 'quiz' | 'progress';

export interface Word {
  id: string;
  de: string;
  tr: string;
  category: WordCategory;
  level: Level;
  type: string;
  gender?: Gender;
  plural?: string;
  examples: [string, string][]; // [German, Turkish][]
  difficulty: 1 | 2 | 3 | 4 | 5;
  synonyms?: string[];
  antonyms?: string[];
  tip?: string;
  relatedWords?: string[];
}

export interface SentenceExample {
  de: string;
  tr: string;
  level: Level;
}

export interface GrammarLesson {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  level: Level;
  iconClass: string;
  content: string;
  exercises?: GrammarExercise[];
}

export interface GrammarExercise {
  id: string;
  question: string;
  type: 'mc' | 'fill' | 'match' | 'transform';
  options?: string[];
  answer: string;
  explanation?: string;
}

export interface QuizQuestion {
  id: string;
  type: QuizMode;
  level: Level;
  category?: WordCategory;
  question: string;
  answer: string;
  options?: string[];
  explanation?: string;
  wordId?: string;
  pairs?: [string, string][]; // for matching
  sentence?: string; // for fill-blank
  blankIndex?: number;
}

export interface QuizState {
  mode: QuizMode;
  difficulty: Level | 'all';
  questions: QuizQuestion[];
  current: number;
  score: number;
  correct: number;
  seconds: number;
  timer: NodeJS.Timeout | null;
  answered: boolean;
}

export interface QuizResult {
  total: number;
  correct: number;
  score: number;
  percentage: number;
  xpEarned: number;
  stars: number;
  timeSpent: number;
}

export interface Achievement {
  id: string;
  name: string;
  icon: string;
  description: string;
  condition: string;
}

export interface UnlockedAchievement extends Achievement {
  unlockedAt: number;
}

export interface SRSData {
  wordId: string;
  repetitions: number;
  easeFactor: number;
  interval: number; // days
  nextReview: number; // timestamp
  lastReview: number;
  correctCount: number;
  wrongCount: number;
}

export interface UserProgress {
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  learnedWords: number;
  quizzesCompleted: number;
  completedLessons: string[];
  dailyActivity: Record<string, number>;
  srsData: Map<string, SRSData>;
  settings: UserSettings;
}

export interface UserSettings {
  dailyNewWords: number;
  dailyReviewLimit: number;
  autoPlayAudio: boolean;
  showTranslation: boolean;
  theme: 'light' | 'dark' | 'system';
  language: 'tr' | 'de' | 'en';
}

export interface LevelInfo {
  name: string;
  xp: number;
}

export interface StatsBlock {
  label: string;
  value: number;
  icon: string;
  color: string;
}

export interface ActivityData {
  date: string;
  count: number;
  label: string;
}

export interface Dialogue {
  id: string;
  title: string;
  scenario: string;
  level: Level;
  lines: DialogueLine[];
  vocabulary: string[]; // word IDs
  culturalNotes: string[];
}

export interface DialogueLine {
  speaker: string;
  de: string;
  tr: string;
  audioHint?: string;
}

export interface ReadingText {
  id: string;
  title: string;
  content: string;
  level: Level;
  category: WordCategory;
  vocabulary: string[]; // word IDs
  questions: ReadingQuestion[];
  translation: string;
}

export interface ReadingQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  duration?: number;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export interface LoadingState {
  isLoading: boolean;
  message?: string;
}

export interface ErrorState {
  hasError: boolean;
  message?: string;
}