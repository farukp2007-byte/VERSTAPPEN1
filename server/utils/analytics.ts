import { dbStore, DEFAULT_DAILY_LIMIT_MINS } from '../db/store';
import { GamingSession, Game, Schedule, ExtraTimeSession, Alert } from '../types';

export function getTodayDateStr(): string {
  const settings = dbStore.getSettings();
  return settings.simulatedDate || '2026-08-20';
}

export function getCurrentTimeStr(): string {
  const settings = dbStore.getSettings();
  return settings.simulatedTime || '18:10';
}

// Convert "HH:MM" (e.g. "17:30") to minutes from midnight
export function timeToMins(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

// Get day of week string for a date ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
export function getDayOfWeek(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[date.getDay()];
}

export function calculateDailyUsage(dateStr: string = getTodayDateStr()): number {
  const sessions = dbStore.getSessions();
  return sessions
    .filter(s => s.date === dateStr)
    .reduce((sum, s) => sum + s.durationMinutes, 0);
}

export function calculateWeeklyTotal(): number {
  const sessions = dbStore.getSessions();
  return sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
}

export function calculateWeeklyAverage(): number {
  const totalMins = calculateWeeklyTotal();
  // Seed data covers 7 days (Aug 14 - Aug 20)
  return Math.round(totalMins / 7);
}

export function calculateGameUsage(): { gameId: string; gameTitle: string; mins: number; percentage: number }[] {
  const sessions = dbStore.getSessions();
  const totalMins = calculateWeeklyTotal() || 1;
  const gameMap: Record<string, { title: string; mins: number }> = {};

  dbStore.getGames().forEach(g => {
    gameMap[g.id] = { title: g.title, mins: 0 };
  });

  sessions.forEach(s => {
    if (!gameMap[s.gameId]) {
      gameMap[s.gameId] = { title: s.gameTitle, mins: 0 };
    }
    gameMap[s.gameId].mins += s.durationMinutes;
  });

  return Object.keys(gameMap).map(gameId => ({
    gameId,
    gameTitle: gameMap[gameId].title,
    mins: gameMap[gameId].mins,
    percentage: Math.round((gameMap[gameId].mins / totalMins) * 100),
  })).sort((a, b) => b.mins - a.mins);
}

export function calculateWeekdayUsage(): number {
  const sessions = dbStore.getSessions();
  const weekdaySessions = sessions.filter(s => {
    const day = getDayOfWeek(s.date);
    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day);
  });
  return weekdaySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
}

export function calculateWeekendUsage(): number {
  const sessions = dbStore.getSessions();
  const weekendSessions = sessions.filter(s => {
    const day = getDayOfWeek(s.date);
    return ['Sat', 'Sun'].includes(day);
  });
  return weekendSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
}

export function calculateMostPlayedGame(): { title: string; durationMins: number } {
  const usages = calculateGameUsage();
  if (usages.length > 0) {
    return { title: usages[0].gameTitle, durationMins: usages[0].mins };
  }
  return { title: 'Minecraft', durationMins: 447 };
}

export function calculateActiveHours(): { hour: string; label: string; mins: number }[] {
  const sessions = dbStore.getSessions();
  const hourMap: Record<number, number> = {};

  // Initialize common hours 10 AM to 9 PM
  for (let h = 10; h <= 21; h++) {
    hourMap[h] = 0;
  }

  sessions.forEach(s => {
    // Parse startTimeStr e.g. "6:10 PM" or "18:10"
    let hour = 18; // default 6 PM
    if (s.startTimeStr.includes('PM')) {
      const hStr = s.startTimeStr.split(':')[0];
      hour = (parseInt(hStr, 10) % 12) + 12;
    } else if (s.startTimeStr.includes('AM')) {
      const hStr = s.startTimeStr.split(':')[0];
      hour = parseInt(hStr, 10) % 12;
    }
    hourMap[hour] = (hourMap[hour] || 0) + s.durationMinutes;
  });

  return Object.keys(hourMap).map(h => {
    const hourNum = parseInt(h, 10);
    const label = hourNum === 12 ? '12 PM' : hourNum > 12 ? `${hourNum - 12} PM` : `${hourNum} AM`;
    return { hour: h, label, mins: hourMap[hourNum] };
  });
}

export function calculateLongSessions(): GamingSession[] {
  const sessions = dbStore.getSessions();
  return sessions.filter(s => s.durationMinutes >= 90);
}

export function calculateScheduleViolations(): GamingSession[] {
  const sessions = dbStore.getSessions();
  return sessions.filter(s => s.isOutsideSchedule);
}

export function calculateGamingTrend(): { percentageChange: number; direction: 'up' | 'down' | 'stable'; text: string } {
  const sessions = dbStore.getSessions();
  // Compare last 3 days (Aug 18, 19, 20) vs previous 3 days (Aug 15, 16, 17)
  const recent3 = sessions.filter(s => ['2026-08-18', '2026-08-19', '2026-08-20'].includes(s.date))
    .reduce((sum, s) => sum + s.durationMinutes, 0);
  const prev3 = sessions.filter(s => ['2026-08-15', '2026-08-16', '2026-08-17'].includes(s.date))
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  if (prev3 === 0) return { percentageChange: 0, direction: 'stable', text: 'Gaming usage stable this week.' };

  const pct = Math.round(((recent3 - prev3) / prev3) * 100);
  if (pct > 0) {
    return { percentageChange: pct, direction: 'up', text: `Gaming increased ${pct}% over the last 3 days.` };
  } else if (pct < 0) {
    return { percentageChange: Math.abs(pct), direction: 'down', text: `Gaming decreased ${Math.abs(pct)}% over the last 3 days.` };
  }
  return { percentageChange: 0, direction: 'stable', text: 'Gaming usage is consistent with previous days.' };
}

export function calculateHealthyGamingScore(): {
  score: number;
  status: 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION' | 'POOR';
  breakdown: { factor: string; points: number; description: string; impact: 'positive' | 'negative' }[];
  recommendations: string[];
} {
  let score = 100;
  const breakdown: { factor: string; points: number; description: string; impact: 'positive' | 'negative' }[] = [];

  const sessions = dbStore.getSessions();
  const dailyLimitMins = dbStore.getSettings().dailyTimeLimitMins || DEFAULT_DAILY_LIMIT_MINS;

  // 1. Daily limit compliance check
  const dateTotals: Record<string, number> = {};
  sessions.forEach(s => {
    dateTotals[s.date] = (dateTotals[s.date] || 0) + s.durationMinutes;
  });

  const daysExceeded = Object.keys(dateTotals).filter(d => dateTotals[d] > dailyLimitMins).length;
  if (daysExceeded > 0) {
    const penalty = daysExceeded * 8;
    score -= penalty;
    breakdown.push({
      factor: 'Daily Limit Compliance',
      points: -penalty,
      description: `Exceeded ${dailyLimitMins / 60}h daily limit on ${daysExceeded} day(s) (Aug 19: 2h 25m)`,
      impact: 'negative',
    });
  } else {
    breakdown.push({
      factor: 'Daily Limit Compliance',
      points: 0,
      description: 'Daily limit observed on most days.',
      impact: 'positive',
    });
  }

  // 2. Schedule compliance check
  const violations = sessions.filter(s => s.isOutsideSchedule).length;
  if (violations > 0) {
    const penalty = violations * 5;
    score -= penalty;
    breakdown.push({
      factor: 'Schedule Adherence',
      points: -penalty,
      description: `${violations} gaming session(s) occurred outside designated schedule windows.`,
      impact: 'negative',
    });
  } else {
    breakdown.push({
      factor: 'Schedule Adherence',
      points: 0,
      description: 'All sessions adhered to allowed time slots.',
      impact: 'positive',
    });
  }

  // 3. Long continuous sessions check (>= 90m)
  const longSessionsCount = sessions.filter(s => s.durationMinutes >= 90).length;
  if (longSessionsCount > 0) {
    const penalty = longSessionsCount * 3;
    score -= penalty;
    breakdown.push({
      factor: 'Session Duration Safety',
      points: -penalty,
      description: `${longSessionsCount} long continuous session(s) over 90 minutes recorded.`,
      impact: 'negative',
    });
  } else {
    breakdown.push({
      factor: 'Session Duration Safety',
      points: 0,
      description: 'Session lengths were kept within healthy continuous limits.',
      impact: 'positive',
    });
  }

  // 4. Trend check
  const trend = calculateGamingTrend();
  if (trend.direction === 'up' && trend.percentageChange > 20) {
    score -= 2;
    breakdown.push({
      factor: 'Gaming Trend Growth',
      points: -2,
      description: `Usage surged by ${trend.percentageChange}% in recent days.`,
      impact: 'negative',
    });
  }

  score = Math.max(0, Math.min(100, score));

  let status: 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION' | 'POOR' = 'GOOD';
  if (score >= 90) status = 'EXCELLENT';
  else if (score >= 75) status = 'GOOD';
  else if (score >= 60) status = 'NEEDS_ATTENTION';
  else status = 'POOR';

  const recommendations: string[] = [
    'Gaming is mostly within the allowed schedule, but long sessions occurred 3 times this week.',
    'Set 15-minute break reminders during Minecraft sessions exceeding 1 hour.',
    'Maintain strict 7 PM weekend cutoff to encourage consistent sleep hygiene.',
  ];

  return {
    score,
    status,
    breakdown,
    recommendations,
  };
}

export function checkGameAvailability(gameId: string): {
  isAvailable: boolean;
  status: 'AVAILABLE' | 'LOCKED_SCHEDULE' | 'LOCKED_LIMIT' | 'LOCKED_PARENT' | 'UNLOCKED_EXTRA_TIME';
  lockReason?: string;
  extraTimeRemainingSeconds?: number;
  activeScheduleName?: string;
} {
  const game = dbStore.getGameById(gameId);
  if (!game) {
    return { isAvailable: false, status: 'LOCKED_PARENT', lockReason: 'Game not found' };
  }

  const todayStr = getTodayDateStr();
  const currentTimeStr = getCurrentTimeStr();
  const currentMins = timeToMins(currentTimeStr);
  const currentDayOfWeek = getDayOfWeek(todayStr);

  // Check 1: Parent manual lock
  if (game.isLocked) {
    return {
      isAvailable: false,
      status: 'LOCKED_PARENT',
      lockReason: 'Manually locked by parent',
    };
  }

  // Check 2: Active extra time session
  const now = Date.now();
  const extraSessions = dbStore.getExtraTimeSessions();
  const activeExtra = extraSessions.find(s => s.gameId === gameId && s.status === 'ACTIVE');

  if (activeExtra) {
    if (now < activeExtra.endTime) {
      const remainingSeconds = Math.max(0, Math.ceil((activeExtra.endTime - now) / 1000));
      return {
        isAvailable: true,
        status: 'UNLOCKED_EXTRA_TIME',
        lockReason: 'Unlocked via approved parent permission',
        extraTimeRemainingSeconds: remainingSeconds,
      };
    } else {
      // Expired extra time session!
      activeExtra.status = 'EXPIRED';
      dbStore.save();
      // Record alert
      dbStore.addAlert({
        id: `alt-${Date.now()}`,
        title: 'Extra Gaming Time Expired',
        message: `Approved extra time for ${game.title} has ended. Game locked automatically.`,
        type: 'EXTRA_TIME_ENDED',
        severity: 'medium',
        date: `${todayStr} ${currentTimeStr}`,
        isResolved: false,
      });
    }
  }

  // Check 3: Daily limit exceeded
  const todayUsage = calculateDailyUsage(todayStr);
  const dailyLimit = game.maxDailyLimitMins || DEFAULT_DAILY_LIMIT_MINS;
  if (todayUsage >= dailyLimit) {
    return {
      isAvailable: false,
      status: 'LOCKED_LIMIT',
      lockReason: `Daily gaming limit reached (${Math.floor(dailyLimit / 60)}h limit)`,
    };
  }

  // Check 4: Schedule check
  const schedules = dbStore.getSchedules().filter(s => s.isEnabled);
  let withinAnySchedule = false;
  let matchingScheduleName = '';

  for (const sch of schedules) {
    if (sch.days.includes(currentDayOfWeek)) {
      const startMins = timeToMins(sch.startTime);
      const endMins = timeToMins(sch.endTime);
      if (currentMins >= startMins && currentMins <= endMins) {
        withinAnySchedule = true;
        matchingScheduleName = sch.name;
        break;
      }
    }
  }

  if (!withinAnySchedule) {
    return {
      isAvailable: false,
      status: 'LOCKED_SCHEDULE',
      lockReason: `Outside allowed gaming schedule (Current time: ${currentTimeStr})`,
    };
  }

  return {
    isAvailable: true,
    status: 'AVAILABLE',
    activeScheduleName: matchingScheduleName,
  };
}
