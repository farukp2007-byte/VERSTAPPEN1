export type UserRole = 'PARENT' | 'CHILD';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  avatarUrl?: string;
}

export interface Game {
  id: string;
  title: string;
  category: string;
  icon: string;
  isLocked: boolean;
  isInstalled: boolean;
  maxDailyLimitMins: number;
  isAvailable: boolean;
  status: 'AVAILABLE' | 'LOCKED_SCHEDULE' | 'LOCKED_LIMIT' | 'LOCKED_PARENT' | 'UNLOCKED_EXTRA_TIME';
  lockReason?: string;
  todayUsageMins: number;
  extraTimeRemainingSeconds?: number;
  activeScheduleName?: string;
}

export interface GamingSession {
  id: string;
  userId: string;
  gameId: string;
  gameTitle: string;
  date: string;
  displayDate: string;
  durationMinutes: number;
  startTimeStr: string;
  startTimestamp: number;
  isOutsideSchedule: boolean;
  createdByExtraTime?: boolean;
}

export interface Schedule {
  id: string;
  name: string;
  days: string[];
  type: 'weekday' | 'weekend' | 'custom';
  startTime: string;
  endTime: string;
  isEnabled: boolean;
}

export interface PermissionRequest {
  id: string;
  userId: string;
  childName: string;
  gameId: string;
  gameTitle: string;
  requestedDurationMins: number;
  status: 'PENDING' | 'APPROVED' | 'DENIED';
  requestTime: string;
  responseTime?: string;
}

export interface ExtraTimeSession {
  id: string;
  userId: string;
  gameId: string;
  gameTitle: string;
  durationMinutes: number;
  startTime: number;
  endTime: number;
  status: 'ACTIVE' | 'EXPIRED';
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'WARNING_15M' | 'LIMIT_EXCEEDED' | 'SCHEDULE_VIOLATION' | 'LATE_NIGHT' | 'USAGE_INCREASE' | 'PERMISSION_REQUEST' | 'EXTRA_TIME_ENDED';
  severity: 'low' | 'medium' | 'high';
  date: string;
  isResolved: boolean;
  relatedId?: string;
}

export interface DashboardData {
  todayUsageMins: number;
  dailyLimitMins: number;
  remainingTimeMins: number;
  weeklyAverageMins: number;
  mostPlayedGame: { title: string; durationMins: number };
  healthyGamingScore: number;
  healthyStatus: string;
  chartData: { date: string; day: string; mins: number; hours: string; isOverLimit: boolean }[];
  gameUsage: { gameId: string; gameTitle: string; mins: number; percentage: number }[];
  recentSessions: GamingSession[];
  scheduleViolationsCount: number;
  scheduleViolations: GamingSession[];
  alerts: Alert[];
  pendingRequestsCount: number;
  requests: PermissionRequest[];
  games: Game[];
  activeCountdown: {
    sessionId: string;
    gameId: string;
    gameTitle: string;
    remainingSeconds: number;
    totalDurationMins: number;
  } | null;
  simulatedTime: string;
  simulatedDate: string;
}

export interface InsightsData {
  weeklyAverageMins: number;
  weekdayTotalMins: number;
  weekendTotalMins: number;
  mostPlayedGame: { title: string; durationMins: number };
  activeHours: { hour: string; label: string; mins: number }[];
  longSessionsCount: number;
  scheduleViolationsCount: number;
  trend: { percentageChange: number; direction: 'up' | 'down' | 'stable'; text: string };
  gameUsage: { gameId: string; gameTitle: string; mins: number; percentage: number }[];
  insightsList: {
    id: string;
    icon: string;
    type: string;
    title: string;
    description: string;
    badge: string;
    severity: 'info' | 'warning' | 'success';
  }[];
}

export interface HealthScoreData {
  score: number;
  status: 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION' | 'POOR';
  breakdown: { factor: string; points: number; description: string; impact: 'positive' | 'negative' }[];
  recommendations: string[];
}
