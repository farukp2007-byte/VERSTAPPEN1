import { Router, Response } from 'express';
import { dbStore } from '../db/store';
import { requireAuth, requireParent, AuthRequest } from '../middleware/auth';
import { checkGameAvailability, getTodayDateStr } from '../utils/analytics';

const router = Router();

// GET /api/games
router.get('/', requireAuth, (_req: AuthRequest, res: Response) => {
  const games = dbStore.getGames();
  const todayStr = getTodayDateStr();

  const result = games.map(g => {
    const statusObj = checkGameAvailability(g.id);
    const todayUsageMins = dbStore.getSessions()
      .filter(s => s.gameId === g.id && s.date === todayStr)
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    return {
      ...g,
      ...statusObj,
      todayUsageMins,
    };
  });

  return res.json(result);
});

// GET /api/games/:id/status
router.get('/:id/status', requireAuth, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const game = dbStore.getGameById(id);
  if (!game) {
    return res.status(404).json({ error: 'Game not found.' });
  }

  const statusObj = checkGameAvailability(id);
  const todayStr = getTodayDateStr();
  const todayUsageMins = dbStore.getSessions()
    .filter(s => s.gameId === id && s.date === todayStr)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  return res.json({
    ...game,
    ...statusObj,
    todayUsageMins,
  });
});

// POST /api/games/:id/lock
router.post('/:id/lock', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const updated = dbStore.updateGameLock(id, true);
  if (!updated) {
    return res.status(404).json({ error: 'Game not found.' });
  }

  dbStore.addAlert({
    id: `alt-${Date.now()}`,
    title: 'Game Locked by Parent',
    message: `${updated.title} was manually locked by parent.`,
    type: 'SCHEDULE_VIOLATION',
    severity: 'medium',
    date: new Date().toISOString().replace('T', ' ').substring(0, 16),
    isResolved: true,
  });

  const statusObj = checkGameAvailability(id);
  return res.json({ ...updated, ...statusObj });
});

// POST /api/games/:id/unlock
router.post('/:id/unlock', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const updated = dbStore.updateGameLock(id, false);
  if (!updated) {
    return res.status(404).json({ error: 'Game not found.' });
  }

  dbStore.addAlert({
    id: `alt-${Date.now()}`,
    title: 'Game Unlocked by Parent',
    message: `${updated.title} was manually unlocked by parent.`,
    type: 'PERMISSION_REQUEST',
    severity: 'low',
    date: new Date().toISOString().replace('T', ' ').substring(0, 16),
    isResolved: true,
  });

  const statusObj = checkGameAvailability(id);
  return res.json({ ...updated, ...statusObj });
});

export default router;
