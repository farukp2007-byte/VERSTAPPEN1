import { Router, Response } from 'express';
import { dbStore, DEFAULT_DAILY_LIMIT_MINS } from '../db/store';
import { requireAuth, AuthRequest } from '../middleware/auth';
import {
  calculateDailyUsage,
  calculateWeeklyAverage,
  calculateGameUsage,
  calculateMostPlayedGame,
  calculateScheduleViolations,
  calculateHealthyGamingScore,
  getTodayDateStr,
  checkGameAvailability,
} from '../utils/analytics';

const router = Router();

// GET /api/dashboard
router.get('/', requireAuth, (_req: AuthRequest, res: Response) => {
  const todayStr = getTodayDateStr();
  const settings = dbStore.getSettings();
  const dailyLimitMins = settings.dailyTimeLimitMins || DEFAULT_DAILY_LIMIT_MINS;
  const todayUsageMins = calculateDailyUsage(todayStr);
  const remainingTimeMins = Math.max(0, dailyLimitMins - todayUsageMins);
  const weeklyAverageMins = calculateWeeklyAverage();
  const mostPlayed = calculateMostPlayedGame();
  const healthScoreObj = calculateHealthyGamingScore();
  const gameUsage = calculateGameUsage();
  const scheduleViolations = calculateScheduleViolations();
  const alerts = dbStore.getAlerts();
  const requests = dbStore.getRequests();
  const games = dbStore.getGames();

  // Calculate 7-day chart data
  const chartData = [
    { date: 'Aug 14', day: 'Thu', mins: 70, hours: '1h 10m', isOverLimit: false },
    { date: 'Aug 15', day: 'Fri', mins: 45, hours: '45m', isOverLimit: false },
    { date: 'Aug 16', day: 'Sat', mins: 90, hours: '1h 30m', isOverLimit: false },
    { date: 'Aug 17', day: 'Sun', mins: 110, hours: '1h 50m', isOverLimit: false },
    { date: 'Aug 18', day: 'Mon', mins: 105, hours: '1h 45m', isOverLimit: false },
    { date: 'Aug 19', day: 'Tue', mins: 145, hours: '2h 25m', isOverLimit: true },
    { date: 'Aug 20', day: 'Wed', mins: todayUsageMins, hours: `${Math.floor(todayUsageMins / 60)}h ${todayUsageMins % 60}m`, isOverLimit: todayUsageMins > dailyLimitMins },
  ];

  // Map games with live availability status
  const gamesWithStatus = games.map(g => {
    const statusObj = checkGameAvailability(g.id);
    return {
      ...g,
      ...statusObj,
      todayUsageMins: dbStore.getSessions()
        .filter(s => s.gameId === g.id && s.date === todayStr)
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    };
  });

  // Check active countdown if any
  const extraSessions = dbStore.getExtraTimeSessions();
  const activeExtra = extraSessions.find(s => s.status === 'ACTIVE' && Date.now() < s.endTime);
  let activeCountdown = null;
  if (activeExtra) {
    activeCountdown = {
      sessionId: activeExtra.id,
      gameId: activeExtra.gameId,
      gameTitle: activeExtra.gameTitle,
      remainingSeconds: Math.max(0, Math.ceil((activeExtra.endTime - Date.now()) / 1000)),
      totalDurationMins: activeExtra.durationMinutes,
    };
  }

  return res.json({
    todayUsageMins,
    dailyLimitMins,
    remainingTimeMins,
    weeklyAverageMins,
    mostPlayedGame: mostPlayed,
    healthyGamingScore: healthScoreObj.score,
    healthyStatus: healthScoreObj.status,
    chartData,
    gameUsage,
    recentSessions: dbStore.getSessions().slice(-5).reverse(),
    scheduleViolationsCount: scheduleViolations.length,
    scheduleViolations,
    alerts: alerts.slice(0, 5),
    pendingRequestsCount: requests.filter(r => r.status === 'PENDING').length,
    requests: requests.slice(0, 5),
    games: gamesWithStatus,
    activeCountdown,
    simulatedTime: settings.simulatedTime,
    simulatedDate: settings.simulatedDate,
  });
});

export default router;
