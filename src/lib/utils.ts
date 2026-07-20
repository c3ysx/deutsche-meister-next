/* =============================================
   DEUTSCHE MEISTER - Utility Functions
   ============================================= */

import { Level, LevelInfo } from './types';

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

export function getLevelInfo(xp: number): { current: LevelInfo; next: LevelInfo; progress: number } {
  let current = LEVEL_SYSTEM[0];
  let next = LEVEL_SYSTEM[1];
  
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
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDateString(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getDayLabel(date: Date = new Date()): string {
  return date.toLocaleDateString('tr-TR', { weekday: 'short' });
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a !== 'object' || typeof b !== 'object') return false;
  
  const keysA = Object.keys(a as object);
  const keysB = Object.keys(b as object);
  
  if (keysA.length !== keysB.length) return false;
  
  return keysA.every(key => deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function getRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'Az önce';
  if (minutes < 60) return `${minutes} dk önce`;
  if (hours < 24) return `${hours} sa önce`;
  if (days < 7) return `${days} gün önce`;
  
  return new Date(timestamp).toLocaleDateString('tr-TR');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c] || c)
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseHtmlEntities(text: string): string {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  return textarea.value;
}

export function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '');
}