import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { DBData, User, Game, GamingSession, Schedule, PermissionRequest, ExtraTimeSession, Alert, SystemSettings } from '../types';

const DATA_DIR = path.join(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'familyguard-db.json');

export const DEFAULT_DAILY_LIMIT_MINS = 120; // 2 hours

export function getInitialSeedData(): DBData {
  const parentPasswordHash = bcrypt.hashSync('parent123', 10);
  const childPasswordHash = bcrypt.hashSync('child123', 10);

  const users: User[] = [
    {
      id: 'user-parent',
      email: 'parent@familyguard.com',
      passwordHash: parentPasswordHash,
      role: 'PARENT',
      name: 'Sarah Mitchell',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    },
    {
      id: 'user-child',
      email: 'child@familyguard.com',
      passwordHash: childPasswordHash,
      role: 'CHILD',
      name: 'Alex Mitchell',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
    },
  ];

  const games: Game[] = [
    { id: 'game-minecraft', title: 'Minecraft', category: 'Sandbox & Creative', icon: 'Boxes', isLocked: false, isInstalled: true, maxDailyLimitMins: 120 },
    { id: 'game-fifa', title: 'FIFA', category: 'Sports & Racing', icon: 'Trophy', isLocked: false, isInstalled: true, maxDailyLimitMins: 120 },
    { id: 'game-fortnite', title: 'Fortnite', category: 'Battle Royale', icon: 'Crosshair', isLocked: false, isInstalled: true, maxDailyLimitMins: 120 },
    { id: 'game-roblox', title: 'Roblox', category: 'Creative & Social', icon: 'Gamepad2', isLocked: false, isInstalled: true, maxDailyLimitMins: 120 },
    { id: 'game-pubg', title: 'PUBG', category: 'Tactical Shooter', icon: 'Target', isLocked: false, isInstalled: true, maxDailyLimitMins: 120 },
    { id: 'game-amongus', title: 'Among Us', category: 'Party & Social', icon: 'Users', isLocked: false, isInstalled: true, maxDailyLimitMins: 120 },
  ];

  const sessions: GamingSession[] = [
    { id: 'sess-1', userId: 'user-child', gameId: 'game-minecraft', gameTitle: 'Minecraft', date: '2026-08-14', displayDate: 'Aug 14', durationMinutes: 70, startTimeStr: '6:00 PM', startTimestamp: new Date('2026-08-14T18:00:00').getTime(), isOutsideSchedule: false },
    { id: 'sess-2', userId: 'user-child', gameId: 'game-fifa', gameTitle: 'FIFA', date: '2026-08-15', displayDate: 'Aug 15', durationMinutes: 45, startTimeStr: '6:15 PM', startTimestamp: new Date('2026-08-15T18:15:00').getTime(), isOutsideSchedule: false },
    { id: 'sess-3', userId: 'user-child', gameId: 'game-minecraft', gameTitle: 'Minecraft', date: '2026-08-16', displayDate: 'Aug 16', durationMinutes: 90, startTimeStr: '6:30 PM', startTimestamp: new Date('2026-08-16T18:30:00').getTime(), isOutsideSchedule: false },
    { id: 'sess-4', userId: 'user-child', gameId: 'game-minecraft', gameTitle: 'Minecraft', date: '2026-08-17', displayDate: 'Aug 17', durationMinutes: 80, startTimeStr: '6:00 PM', startTimestamp: new Date('2026-08-17T18:00:00').getTime(), isOutsideSchedule: false },
    { id: 'sess-5', userId: 'user-child', gameId: 'game-fifa', gameTitle: 'FIFA', date: '2026-08-17', displayDate: 'Aug 17', durationMinutes: 30, startTimeStr: '7:30 PM', startTimestamp: new Date('2026-08-17T19:30:00').getTime(), isOutsideSchedule: true },
    { id: 'sess-6', userId: 'user-child', gameId: 'game-minecraft', gameTitle: 'Minecraft', date: '2026-08-18', displayDate: 'Aug 18', durationMinutes: 105, startTimeStr: '6:15 PM', startTimestamp: new Date('2026-08-18T18:15:00').getTime(), isOutsideSchedule: false },
    { id: 'sess-7', userId: 'user-child', gameId: 'game-fortnite', gameTitle: 'Fortnite', date: '2026-08-19', displayDate: 'Aug 19', durationMinutes: 145, startTimeStr: '7:00 PM', startTimestamp: new Date('2026-08-19T19:00:00').getTime(), isOutsideSchedule: true },
    { id: 'sess-8', userId: 'user-child', gameId: 'game-minecraft', gameTitle: 'Minecraft', date: '2026-08-20', displayDate: 'Aug 20', durationMinutes: 102, startTimeStr: '6:10 PM', startTimestamp: new Date('2026-08-20T18:10:00').getTime(), isOutsideSchedule: false },
  ];

  const schedules: Schedule[] = [
    { id: 'sch-1', name: 'Weekday Schedule', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], type: 'weekday', startTime: '17:00', endTime: '19:00', isEnabled: true },
    { id: 'sch-2', name: 'Weekend Morning', days: ['Sat', 'Sun'], type: 'weekend', startTime: '10:00', endTime: '12:00', isEnabled: true },
    { id: 'sch-3', name: 'Weekend Evening', days: ['Sat', 'Sun'], type: 'weekend', startTime: '17:00', endTime: '20:00', isEnabled: true },
  ];

  const requests: PermissionRequest[] = [];

  const extraTimeSessions: ExtraTimeSession[] = [];

  const alerts: Alert[] = [
    { id: 'alt-1', title: 'Schedule Violation Detected', message: 'Fortnite was played outside allowed schedule on Aug 19.', type: 'SCHEDULE_VIOLATION', severity: 'high', date: '2026-08-19 19:00', isResolved: false, relatedId: 'sess-7' },
    { id: 'alt-2', title: 'Daily Limit Exceeded', message: 'Gaming session exceeded 2h daily limit on Aug 19.', type: 'LIMIT_EXCEEDED', severity: 'medium', date: '2026-08-19 19:25', isResolved: false },
    { id: 'alt-3', title: 'Weekly Gaming Increase', message: 'Gaming time increased by 24% compared to previous week.', type: 'USAGE_INCREASE', severity: 'low', date: '2026-08-20 09:00', isResolved: true },
  ];

  const settings: SystemSettings = {
    simulatedTime: '18:10', // Default simulation time e.g. 6:10 PM
    simulatedDate: '2026-08-20',
    demoMode: true,
    dailyTimeLimitMins: DEFAULT_DAILY_LIMIT_MINS,
  };

  return {
    users,
    games,
    sessions,
    schedules,
    requests,
    extraTimeSessions,
    alerts,
    settings,
  };
}

class Store {
  private data: DBData;

  constructor() {
    this.ensureDataDir();
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      } catch (err) {
        console.error('Failed to read db file, re-initializing seed data', err);
        this.data = getInitialSeedData();
        this.save();
      }
    } else {
      this.data = getInitialSeedData();
      this.save();
    }
  }

  private ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  public save() {
    try {
      this.ensureDataDir();
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save store to file:', err);
    }
  }

  public resetToSeed() {
    this.data = getInitialSeedData();
    this.save();
    return this.data;
  }

  public getData(): DBData {
    return this.data;
  }

  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public getGames(): Game[] {
    return this.data.games;
  }

  public getGameById(id: string): Game | undefined {
    return this.data.games.find(g => g.id === id);
  }

  public updateGameLock(id: string, isLocked: boolean): Game | undefined {
    const game = this.data.games.find(g => g.id === id);
    if (game) {
      game.isLocked = isLocked;
      this.save();
    }
    return game;
  }

  public getSessions(): GamingSession[] {
    return this.data.sessions;
  }

  public addSession(session: GamingSession): GamingSession {
    this.data.sessions.push(session);
    this.save();
    return session;
  }

  public getSchedules(): Schedule[] {
    return this.data.schedules;
  }

  public addSchedule(schedule: Schedule): Schedule {
    this.data.schedules.push(schedule);
    this.save();
    return schedule;
  }

  public updateSchedule(id: string, update: Partial<Schedule>): Schedule | undefined {
    const idx = this.data.schedules.findIndex(s => s.id === id);
    if (idx !== -1) {
      this.data.schedules[idx] = { ...this.data.schedules[idx], ...update };
      this.save();
      return this.data.schedules[idx];
    }
    return undefined;
  }

  public deleteSchedule(id: string): boolean {
    const lenBefore = this.data.schedules.length;
    this.data.schedules = this.data.schedules.filter(s => s.id !== id);
    if (this.data.schedules.length !== lenBefore) {
      this.save();
      return true;
    }
    return false;
  }

  public getRequests(): PermissionRequest[] {
    return this.data.requests;
  }

  public getRequestById(id: string): PermissionRequest | undefined {
    return this.data.requests.find(r => r.id === id);
  }

  public addRequest(request: PermissionRequest): PermissionRequest {
    this.data.requests.push(request);
    this.save();
    return request;
  }

  public updateRequest(id: string, update: Partial<PermissionRequest>): PermissionRequest | undefined {
    const idx = this.data.requests.findIndex(r => r.id === id);
    if (idx !== -1) {
      this.data.requests[idx] = { ...this.data.requests[idx], ...update };
      this.save();
      return this.data.requests[idx];
    }
    return undefined;
  }

  public getExtraTimeSessions(): ExtraTimeSession[] {
    return this.data.extraTimeSessions;
  }

  public addExtraTimeSession(session: ExtraTimeSession): ExtraTimeSession {
    // Expire any prior active extra time for this game
    this.data.extraTimeSessions.forEach(s => {
      if (s.gameId === session.gameId && s.status === 'ACTIVE') {
        s.status = 'EXPIRED';
      }
    });
    this.data.extraTimeSessions.push(session);
    this.save();
    return session;
  }

  public updateExtraTimeSession(id: string, update: Partial<ExtraTimeSession>): ExtraTimeSession | undefined {
    const idx = this.data.extraTimeSessions.findIndex(s => s.id === id);
    if (idx !== -1) {
      this.data.extraTimeSessions[idx] = { ...this.data.extraTimeSessions[idx], ...update };
      this.save();
      return this.data.extraTimeSessions[idx];
    }
    return undefined;
  }

  public getAlerts(): Alert[] {
    return this.data.alerts;
  }

  public addAlert(alert: Alert): Alert {
    this.data.alerts.unshift(alert);
    this.save();
    return alert;
  }

  public resolveAlert(id: string): Alert | undefined {
    const alert = this.data.alerts.find(a => a.id === id);
    if (alert) {
      alert.isResolved = true;
      this.save();
    }
    return alert;
  }

  public deleteAlert(id: string): boolean {
    const lenBefore = this.data.alerts.length;
    this.data.alerts = this.data.alerts.filter(a => a.id !== id);
    if (this.data.alerts.length !== lenBefore) {
      this.save();
      return true;
    }
    return false;
  }

  public getSettings(): SystemSettings {
    return this.data.settings;
  }

  public updateSettings(update: Partial<SystemSettings>): SystemSettings {
    this.data.settings = { ...this.data.settings, ...update };
    this.save();
    return this.data.settings;
  }
}

export const dbStore = new Store();
