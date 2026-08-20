export type UserRole = 'PARENT' | 'CHILD';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  name: string;
  avatarUrl?: string;
}

export interface Game {
  id: string;
  title: string;
  icon: string;
  category: string;
  isLocked: boolean; // Manually locked by parent
  isInstalled: boolean;
  maxDailyLimitMins: number; // e.g. 120 (2h)
}

export interface GamingSession {
  id: string;
  userId: string;
  gameId: string;
  gameTitle: string;
  date: string; // "YYYY-MM-DD" e.g. "2026-08-20" or "Aug 20"
  displayDate: string; // "Aug 20"
  durationMinutes: number;
  startTimeStr: string; // "6:10 PM"
  startTimestamp: number;
  isOutsideSchedule: boolean;
  createdByExtraTime?: boolean;
}

export interface Schedule {
  id: string;
  name: string;
  days: string[]; // ["Mon", "Tue", "Wed", "Thu", "Fri"] or ["Sat", "Sun"]
  type: 'weekday' | 'weekend' | 'custom';
  startTime: string; // "17:00"
  endTime: string; // "19:00"
  isEnabled: boolean;
}

export interface PermissionRequest {
  id: string;
  userId: string;
  childName: string;
  gameId: string;
  gameTitle: string;
  requestedDurationMins: number; // 30 or 60
  status: 'PENDING' | 'APPROVED' | 'DENIED';
  requestTime: string; // ISO string
  responseTime?: string;
}

export interface ExtraTimeSession {
  id: string;
  userId: string;
  gameId: string;
  gameTitle: string;
  durationMinutes: number;
  startTime: number; // ms timestamp
  endTime: number; // ms timestamp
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

export interface SystemSettings {
  simulatedTime: string; // "18:10" or "19:30"
  simulatedDate: string; // "2026-08-20"
  demoMode: boolean;
  dailyTimeLimitMins: number; // Default 120 (2h)
}

export interface DBData {
  users: User[];
  games: Game[];
  sessions: GamingSession[];
  schedules: Schedule[];
  requests: PermissionRequest[];
  extraTimeSessions: ExtraTimeSession[];
  alerts: Alert[];
  settings: SystemSettings;
}
