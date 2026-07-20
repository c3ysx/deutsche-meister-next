'use client';

import Link from 'next/link';
import { useProgress } from '@/hooks/useProgress';
import { ACHIEVEMENTS } from '@/lib/constants';
import { useMemo } from 'react';

export default function ProgressDashboard() {
  const {
    xp,
    streak,
    learnedWords,
    quizzesCompleted,
    dailyActivity,
    unlockedAchievements,
    levelInfo,
    srsStats,
    isLoaded,
  } = useProgress();

  // Get last 7 days activity
  const weeklyActivity = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = date.toISOString().slice(0, 10);
      const dayLabel = date.toLocaleDateString('tr-TR', { weekday: 'short' });
      days.push({
        date: key,
        label: dayLabel,
        xp: dailyActivity[key] || 0,
      });
    }
    return days;
  }, [dailyActivity]);

  const maxDailyXP = Math.max(...weeklyActivity.map(d => d.xp), 1);

  // Merge achievements with unlock status
  const allAchievements = useMemo(() => {
    const unlockedIds = new Set(unlockedAchievements.map(a => a.id));
    return ACHIEVEMENTS.map(a => ({
      ...a,
      unlocked: unlockedIds.has(a.id),
    }));
  }, [unlockedAchievements]);

  if (!isLoaded) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const xpProgress = levelInfo.progress;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 w-full animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold mb-2">My Progress</h1>
          <p className="text-foreground/60 text-lg">Track your journey to mastering German.</p>
        </div>
        <div className="glass px-6 py-3 rounded-full border border-border flex items-center gap-3">
          <span className="text-2xl">🔥</span>
          <div>
            <div className="font-bold text-xl">{streak} Days</div>
            <div className="text-xs text-foreground/60">Current Streak</div>
          </div>
        </div>
      </div>

      {/* Level & XP Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-2 glass p-8 rounded-3xl border border-border">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Current Level: <span className="text-primary">{levelInfo.current.name}</span></h2>
            <div className="text-sm font-semibold text-foreground/50">Next: {levelInfo.next.name}</div>
          </div>

          <div className="flex items-end gap-2 mb-2">
            <span className="text-4xl font-black text-primary">{xp.toLocaleString()}</span>
            <span className="text-foreground/60 font-medium mb-1">/ {levelInfo.next.xp.toLocaleString()} XP</span>
          </div>

          <div className="w-full bg-border rounded-full h-4 mb-2 overflow-hidden shadow-inner">
            <div
              className="bg-gradient-to-r from-primary to-purple-500 h-full rounded-full transition-all duration-1000 relative"
              style={{ width: `${xpProgress}%` }}
            >
              <div className="absolute inset-0 bg-white/10 rounded-full"></div>
            </div>
          </div>
          <p className="text-xs text-foreground/50 text-right">{Math.round(xpProgress)}% completed</p>
        </div>

        <div className="grid grid-rows-2 gap-6">
          <div className="glass p-6 rounded-3xl border border-border flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 text-2xl">
              📚
            </div>
            <div>
              <div className="text-3xl font-bold">{learnedWords}</div>
              <div className="text-sm text-foreground/60">Words Learned</div>
            </div>
          </div>
          <div className="glass p-6 rounded-3xl border border-border flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 text-2xl">
              🎯
            </div>
            <div>
              <div className="text-3xl font-bold">{quizzesCompleted}</div>
              <div className="text-sm text-foreground/60">Quizzes Passed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Activity Chart */}
      <div className="glass p-8 rounded-3xl border border-border mb-10">
        <h2 className="text-2xl font-bold mb-6">Weekly Activity</h2>
        <div className="flex items-end justify-between gap-2 h-40">
          {weeklyActivity.map((day) => (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
              <span className="text-xs font-medium text-foreground/60">{day.xp > 0 ? `${day.xp} XP` : ''}</span>
              <div className="w-full flex justify-center">
                <div
                  className={`w-full max-w-12 rounded-lg transition-all duration-500 ${day.xp > 0 ? 'bg-gradient-to-t from-primary to-primary/60' : 'bg-border'}`}
                  style={{ height: `${Math.max(8, (day.xp / maxDailyXP) * 120)}px` }}
                />
              </div>
              <span className="text-xs text-foreground/50 font-medium">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SRS Stats */}
      {srsStats.total > 0 && (
        <div className="glass p-8 rounded-3xl border border-border mb-10">
          <h2 className="text-2xl font-bold mb-6">Memory Stats (SRS)</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 rounded-xl bg-background/50 border border-border">
              <div className="text-2xl font-bold text-foreground">{srsStats.total}</div>
              <div className="text-xs text-foreground/60 mt-1">Total Cards</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
              <div className="text-2xl font-bold text-blue-500">{srsStats.newCards}</div>
              <div className="text-xs text-foreground/60 mt-1">New</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20">
              <div className="text-2xl font-bold text-yellow-500">{srsStats.learning}</div>
              <div className="text-xs text-foreground/60 mt-1">Learning</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-green-500/5 border border-green-500/20">
              <div className="text-2xl font-bold text-green-500">{srsStats.review}</div>
              <div className="text-xs text-foreground/60 mt-1">Review</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-purple-500/5 border border-purple-500/20">
              <div className="text-2xl font-bold text-purple-500">{srsStats.mature}</div>
              <div className="text-xs text-foreground/60 mt-1">Mature</div>
            </div>
          </div>
          {srsStats.dueToday > 0 && (
            <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between">
              <span className="font-medium text-primary">📬 {srsStats.dueToday} cards due for review today!</span>
              <Link href="/vocabulary/review" className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors">
                Review Now
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Achievements */}
      <h2 className="text-2xl font-bold mb-6">Achievements</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {allAchievements.slice(0, 12).map((ach) => (
          <div
            key={ach.id}
            className={`p-5 rounded-2xl border transition-all ${
              ach.unlocked
                ? 'glass border-primary/20 hover:border-primary/50 hover:-translate-y-0.5'
                : 'bg-card/50 border-border opacity-50 grayscale'
            }`}
          >
            <div className="text-4xl mb-3">{ach.icon}</div>
            <h3 className="font-bold text-lg mb-1">{ach.name}</h3>
            <p className="text-sm text-foreground/70">{ach.description}</p>
            {ach.unlocked && (
              <span className="inline-block mt-2 text-xs text-primary font-semibold">✅ Kazanıldı</span>
            )}
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="mt-12 flex justify-center gap-4 flex-wrap">
        <Link href="/vocabulary/review" className="px-8 py-4 rounded-full bg-primary text-white font-bold hover:scale-105 transition-transform shadow-lg shadow-primary/20">
          Daily Review
        </Link>
        <Link href="/quiz" className="px-8 py-4 rounded-full glass border border-border font-bold hover:scale-105 transition-transform">
          Take a Quiz
        </Link>
      </div>
    </div>
  );
}
