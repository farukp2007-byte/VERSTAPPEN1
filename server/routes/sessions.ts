import { Router, Response } from 'express';
import { dbStore } from '../db/store';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { getTodayDateStr, getCurrentTimeStr } from '../utils/analytics';

const router = Router();

// GET /api/gaming-sessions
router.get('/', requireAuth, (_req: AuthRequest, res: Response) => {
  const sessions = dbStore.getSessions();
  return res.json(sessions);
});

// POST /api/gaming-sessions
router.post('/', requireAuth, (req: AuthRequest, res: Response) => {
  const { gameId, gameTitle, durationMinutes, isOutsideSchedule, createdByExtraTime } = req.body;
  if (!gameId || !durationMinutes) {
    return res.status(400).json({ error: 'gameId and durationMinutes are required.' });
  }

  const todayStr = getTodayDateStr();
  const timeStr = getCurrentTimeStr();

  const newSession = dbStore.addSession({
    id: `sess-${Date.now()}`,
    userId: req.user?.id || 'user-child',
    gameId,
    gameTitle: gameTitle || 'Game',
    date: todayStr,
    displayDate: 'Aug 20',
    durationMinutes: Number(durationMinutes),
    startTimeStr: timeStr,
    startTimestamp: Date.now(),
    isOutsideSchedule: !!isOutsideSchedule,
    createdByExtraTime: !!createdByExtraTime,
  });

  return res.status(201).json(newSession);
});

export default router;
