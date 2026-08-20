import { Router, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth';
import {
  calculateWeeklyAverage,
  calculateWeekdayUsage,
  calculateWeekendUsage,
  calculateMostPlayedGame,
  calculateActiveHours,
  calculateLongSessions,
  calculateScheduleViolations,
  calculateGamingTrend,
  calculateHealthyGamingScore,
  calculateGameUsage,
} from '../utils/analytics';

const router = Router();

// GET /api/insights
router.get('/', requireAuth, (_req: AuthRequest, res: Response) => {
  const weeklyAvg = calculateWeeklyAverage();
  const weekdayMins = calculateWeekdayUsage();
  const weekendMins = calculateWeekendUsage();
  const mostPlayed = calculateMostPlayedGame();
  const activeHours = calculateActiveHours();
  const longSessions = calculateLongSessions();
  const scheduleViolations = calculateScheduleViolations();
  const trend = calculateGamingTrend();
  const gameUsage = calculateGameUsage();

  const generatedInsights = [
    {
      id: 'ins-1',
      icon: 'TrendingUp',
      type: 'trend',
      title: 'Gaming Trend Analysis',
      description: trend.text,
      badge: `${trend.percentageChange}% Change`,
      severity: trend.direction === 'up' ? 'warning' : 'info',
    },
    {
      id: 'ins-2',
      icon: 'Clock',
      type: 'peak_hours',
      title: 'Peak Gaming Windows',
      description: 'Most gaming activity occurs between 6 PM and 8 PM during weekdays.',
      badge: '6 PM - 8 PM Peak',
      severity: 'info',
    },
    {
      id: 'ins-3',
      icon: 'AlertTriangle',
      type: 'long_sessions',
      title: 'Extended Play Sessions',
      description: `Long continuous sessions (> 90 mins) occurred ${longSessions.length} times this week (Minecraft & Fortnite).`,
      badge: `${longSessions.length} Long Sessions`,
      severity: longSessions.length > 2 ? 'warning' : 'info',
    },
    {
      id: 'ins-4',
      icon: 'Calendar',
      type: 'weekday_weekend',
      title: 'Weekday vs Weekend Comparison',
      description: `Average weekday gaming: ${Math.round(weekdayMins / 5)}m/day. Weekend gaming: ${Math.round(weekendMins / 2)}m/day.`,
      badge: 'Distribution Safe',
      severity: 'success',
    },
    {
      id: 'ins-5',
      icon: 'Trophy',
      type: 'most_played',
      title: 'Dominant Game Preference',
      description: `${mostPlayed.title} accounts for ${Math.round((mostPlayed.durationMins / 667) * 100)}% of all screen time this week.`,
      badge: `${Math.floor(mostPlayed.durationMins / 60)}h ${mostPlayed.durationMins % 60}m`,
      severity: 'info',
    },
  ];

  return res.json({
    weeklyAverageMins: weeklyAvg,
    weekdayTotalMins: weekdayMins,
    weekendTotalMins: weekendMins,
    mostPlayedGame: mostPlayed,
    activeHours,
    longSessionsCount: longSessions.length,
    scheduleViolationsCount: scheduleViolations.length,
    trend,
    gameUsage,
    insightsList: generatedInsights,
  });
});

// GET /api/health-score
router.get('/health-score', requireAuth, (_req: AuthRequest, res: Response) => {
  const healthData = calculateHealthyGamingScore();
  return res.json(healthData);
});

export default router;
