/* =============================================
   DEUTSCHE MEISTER - Sabitler
   ============================================= */

import { Level, Achievement, WordCategory, LevelInfo } from './types';

export const LEVEL_SYSTEM: LevelInfo[] = [
  { name: 'Neuling (Acemi)', xp: 0 },
  { name: 'Anfänger (Başlangıç)', xp: 100 },
  { name: 'Schüler (Öğrenci)', xp: 250 },
  { name: 'Sprachliebhaber (Dilsever)', xp: 500 },
  { name: 'Fortgeschritten (Gelişmiş)', xp: 1000 },
  { name: 'Profi (Profesyonel)', xp: 2000 },
  { name: 'Experte (Uzman)', xp: 3500 },
  { name: 'Meister (Usta)', xp: 5000 },
  { name: 'Sprachgenie (Dil Dahisi)', xp: 7500 },
  { name: 'Deutscher Meister (Almanya Şampiyonu)', xp: 10000 },
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_quiz', name: 'İlk Quiz', icon: '🎯', description: 'İlk quizi tamamla', condition: 'quiz_1' },
  { id: 'perfect_score', name: 'Mükemmel Skor', icon: '💯', description: 'Bir quizde %100 başarı', condition: 'perfect' },
  { id: 'words_10', name: '10 Kelime', icon: '📚', description: '10 kelime öğren', condition: 'words_10' },
  { id: 'words_50', name: 'Kelime Koleksiyoncusu', icon: '📖', description: '50 kelime öğren', condition: 'words_50' },
  { id: 'words_100', name: 'Kelime Ustası', icon: '🏆', description: '100 kelime öğren', condition: 'words_100' },
  { id: 'words_250', name: 'Kelime Avcısı', icon: '🔍', description: '250 kelime öğren', condition: 'words_250' },
  { id: 'words_500', name: 'Kelime Koleksiyoneri', icon: '📚', description: '500 kelime öğren', condition: 'words_500' },
  { id: 'words_1000', name: 'Kelime Enstitüsü', icon: '🏛️', description: '1000 kelime öğren', condition: 'words_1000' },
  { id: 'streak_3', name: '3 Gün Serisi', icon: '🔥', description: '3 gün üst üste öğren', condition: 'streak_3' },
  { id: 'streak_7', name: 'Haftalık Seri', icon: '🔥', description: '7 gün üst üste öğren', condition: 'streak_7' },
  { id: 'streak_14', name: 'Yarım Ay Serisi', icon: '🔥', description: '14 gün üst üste öğren', condition: 'streak_14' },
  { id: 'streak_30', name: 'Azimli Öğrenci', icon: '💪', description: '30 gün seri', condition: 'streak_30' },
  { id: 'streak_60', name: 'Kara Bant', icon: '🥋', description: '60 gün seri', condition: 'streak_60' },
  { id: 'streak_100', name: 'Efsanevi', icon: '👑', description: '100 gün seri', condition: 'streak_100' },
  { id: 'quiz_master', name: 'Quiz Master', icon: '👑', description: '10 quiz tamamla', condition: 'quiz_10' },
  { id: 'quiz_legend', name: 'Quiz Efsanesi', icon: '🏆', description: '50 quiz tamamla', condition: 'quiz_50' },
  { id: 'article_master', name: 'Artikel Kralı', icon: '📝', description: 'Artikel yarışında 10 doğru', condition: 'article_10' },
  { id: 'article_legend', name: 'Artikel Efsanesi', icon: '👑', description: 'Artikel yarışında 50 doğru', condition: 'article_50' },
  { id: 'level_a1', name: 'A1 Tamamlandı', icon: '🎓', description: 'Tüm A1 derslerini bitir', condition: 'level_a1' },
  { id: 'level_a2', name: 'A2 Tamamlandı', icon: '🎓', description: 'Tüm A2 derslerini bitir', condition: 'level_a2' },
  { id: 'level_b1', name: 'B1 Tamamlandı', icon: '🎓', description: 'Tüm B1 derslerini bitir', condition: 'level_b1' },
  { id: 'level_b2', name: 'B2 Tamamlandı', icon: '🎓', description: 'Tüm B2 derslerini bitir', condition: 'level_b2' },
  { id: 'xp_500', name: 'Almanya\'ya Yolculuk', icon: '✈️', description: '500 XP kazan', condition: 'xp_500' },
  { id: 'xp_2000', name: 'Profesyonel', icon: '💼', description: '2000 XP kazan', condition: 'xp_2000' },
  { id: 'xp_5000', name: 'Usta', icon: '🏆', description: '5000 XP kazan', condition: 'xp_5000' },
  { id: 'srs_master', name: 'SRS Ustası', icon: '🧠', description: '100 kez tekrar yap', condition: 'srs_100' },
  { id: 'speed_demon', name: 'Hız Şeytanı', icon: '⚡', description: '10 saniyede cevapla', condition: 'speed_10' },
  { id: 'category_master', name: 'Kategori Uzmanı', icon: '🎯', description: 'Bir kategoride 50 kelime', condition: 'cat_50' },
  { id: 'all_categories', name: 'Renesans İnsanı', icon: '🌟', description: 'Tüm kategorilerde 20 kelime', condition: 'all_cats' },
];

export const CATEGORY_LABELS: Record<WordCategory, string> = {
  daily: 'Günlük Hayat',
  travel: 'Seyahat',
  food: 'Yemek & İçecek',
  business: 'İş',
  emotions: 'Duygular',
  education: 'Eğitim',
  hobby: 'Hobiler',
  shopping: 'Alışveriş',
  health: 'Sağlık',
  media: 'Medya',
  sports: 'Spor',
  nature: 'Doğa',
  technology: 'Teknoloji',
  culture: 'Kültür',
  admin: 'Resmi İşler'
};

export const SRS_INITIAL_EASE_FACTOR = 2.5;
export const SRS_MIN_EASE_FACTOR = 1.3;
export const SRS_EASY_BONUS = 1.3;
export const SRS_HARD_PENALTY = 0.85;
export const SRS_AGAIN_PENALTY = 0.5;

export const XP_VALUES = {
  WORD_LEARNED: 5,
  WORD_REVIEW_CORRECT: 3,
  WORD_REVIEW_HARD: 2,
  WORD_REVIEW_EASY: 4,
  QUIZ_CORRECT: 8,
  QUIZ_COMPLETE: 10,
  QUIZ_PERFECT: 20,
  LESSON_COMPLETE: 15,
  STREAK_DAILY: 5,
  DAILY_CHALLENGE: 20,
};

export const STORAGE_KEYS = {
  VOCAB_LEARNED: 'dm_learned',
  VOCAB_HARD: 'dm_hard',
  XP: 'dm_xp',
  STREAK: 'dm_streak',
  LAST_DATE: 'dm_lastDate',
  LEARNED_COUNT: 'dm_learnedWords',
  QUIZ_COUNT: 'dm_quizzes',
  LESSONS: 'dm_lessons',
  ACTIVITY: 'dm_activity',
  UNLOCKED: 'dm_unlocked',
  SRS_DATA: 'dm_srs',
  SETTINGS: 'dm_settings',
};

export const DEFAULT_SETTINGS = {
  dailyNewWords: 10,
  dailyReviewLimit: 50,
  autoPlayAudio: false,
  showTranslation: true,
  theme: 'light',
  language: 'tr',
};