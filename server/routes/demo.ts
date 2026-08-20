import { Router, Response } from 'express';
import { dbStore } from '../db/store';
import { requireAuth, requireParent, AuthRequest } from '../middleware/auth';
import { PermissionRequest, ExtraTimeSession } from '../types';
import { getTodayDateStr } from '../utils/analytics';

const router = Router();

// POST /api/demo/reset - Restore original seed dataset
router.post('/reset', requireAuth, requireParent, (_req: AuthRequest, res: Response) => {
  const resetData = dbStore.resetToSeed();
  return res.json({
    message: 'Demo dataset restored to original seed state successfully.',
    data: resetData,
  });
});

// POST /api/demo/simulate-time - Change simulated time (e.g., "18:30" or "19:30")
router.post('/simulate-time', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const { timeStr } = req.body; // e.g. "18:30" or "19:30"
  if (!timeStr) {
    return res.status(400).json({ error: 'timeStr (e.g. "19:30") is required.' });
  }

  dbStore.updateSettings({ simulatedTime: timeStr });

  return res.json({
    message: `Simulated time updated to ${timeStr}`,
    simulatedTime: timeStr,
  });
});

// POST /api/demo/create-test-request - Create a test permission request for Fortnite
router.post('/create-test-request', requireAuth, requireParent, (_req: AuthRequest, res: Response) => {
  // Clear any existing request for Fortnite to allow smooth test creation
  const fortniteGame = dbStore.getGameById('game-fortnite');
  const title = fortniteGame ? fortniteGame.title : 'Fortnite';

  const newReq: PermissionRequest = {
    id: `req-${Date.now()}`,
    userId: 'user-child',
    childName: 'Alex Mitchell',
    gameId: 'game-fortnite',
    gameTitle: title,
    requestedDurationMins: 30,
    status: 'PENDING',
    requestTime: new Date().toISOString(),
  };

  dbStore.addRequest(newReq);

  dbStore.addAlert({
    id: `alt-${Date.now()}`,
    title: 'New Permission Request',
    message: `Alex requested 30 minutes extra time for ${title}.`,
    type: 'PERMISSION_REQUEST',
    severity: 'medium',
    date: `${getTodayDateStr()} 19:30`,
    isResolved: false,
    relatedId: newReq.id,
  });

  return res.status(201).json({
    message: 'Test permission request created for Fortnite.',
    request: newReq,
  });
});

// POST /api/demo/fast-forward-timer - Instantly expire countdown and trigger auto-lock & alert
router.post('/fast-forward-timer', requireAuth, requireParent, (_req: AuthRequest, res: Response) => {
  const extraSessions = dbStore.getExtraTimeSessions();
  const activeExtra = extraSessions.find(s => s.status === 'ACTIVE');

  if (!activeExtra) {
    // If no active session, create a short 2-second one and immediately expire it
    const fakeExtra: ExtraTimeSession = {
      id: `ext-${Date.now()}`,
      userId: 'user-child',
      gameId: 'game-fortnite',
      gameTitle: 'Fortnite',
      durationMinutes: 30,
      startTime: Date.now() - 30 * 60 * 1000,
      endTime: Date.now() - 1000, // expired 1 sec ago
      status: 'EXPIRED',
    };
    dbStore.addExtraTimeSession(fakeExtra);
  } else {
    // Mark existing active extra session as expired right now
    activeExtra.status = 'EXPIRED';
    activeExtra.endTime = Date.now() - 1000;
    dbStore.save();
  }

  // Lock Fortnite automatically
  dbStore.updateGameLock('game-fortnite', true);

  // Generate extra time ended alert
  const alertId = `alt-${Date.now()}`;
  dbStore.addAlert({
    id: alertId,
    title: 'Extra Gaming Time Expired',
    message: 'Approved extra time for Fortnite has ended. Game locked automatically.',
    type: 'EXTRA_TIME_ENDED',
    severity: 'high',
    date: `${getTodayDateStr()} 20:00`,
    isResolved: false,
  });

  // Record completed extra gaming session in database
  dbStore.addSession({
    id: `sess-${Date.now()}`,
    userId: 'user-child',
    gameId: 'game-fortnite',
    gameTitle: 'Fortnite',
    date: getTodayDateStr(),
    displayDate: 'Aug 20',
    durationMinutes: 30,
    startTimeStr: '7:30 PM',
    startTimestamp: Date.now() - 30 * 60 * 1000,
    isOutsideSchedule: true,
    createdByExtraTime: true,
  });

  return res.json({
    message: 'Extra time countdown fast-forwarded! Fortnite auto-locked, alert generated, session recorded.',
  });
});

export default router;
