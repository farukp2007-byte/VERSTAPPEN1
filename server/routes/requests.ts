import { Router, Response } from 'express';
import { dbStore } from '../db/store';
import { requireAuth, requireParent, AuthRequest } from '../middleware/auth';
import { PermissionRequest, ExtraTimeSession } from '../types';
import { getTodayDateStr, getCurrentTimeStr } from '../utils/analytics';

const router = Router();

// GET /api/permission-requests
router.get('/', requireAuth, (_req: AuthRequest, res: Response) => {
  const requests = dbStore.getRequests();
  return res.json(requests.slice().reverse());
});

// POST /api/permission-requests
router.post('/', requireAuth, (req: AuthRequest, res: Response) => {
  const { gameId, gameTitle, requestedDurationMins } = req.body;

  if (!gameId) {
    return res.status(400).json({ error: 'gameId is required.' });
  }

  const existingPending = dbStore.getRequests().find(
    r => r.gameId === gameId && r.status === 'PENDING'
  );

  if (existingPending) {
    return res.status(400).json({
      error: 'A pending permission request already exists for this game.',
      request: existingPending,
    });
  }

  const game = dbStore.getGameById(gameId);
  const title = game ? game.title : gameTitle || 'Game';

  const newRequest: PermissionRequest = {
    id: `req-${Date.now()}`,
    userId: req.user?.id || 'user-child',
    childName: req.user?.name || 'Alex Mitchell',
    gameId,
    gameTitle: title,
    requestedDurationMins: Number(requestedDurationMins) || 30,
    status: 'PENDING',
    requestTime: new Date().toISOString(),
  };

  dbStore.addRequest(newRequest);

  dbStore.addAlert({
    id: `alt-${Date.now()}`,
    title: 'New Permission Request',
    message: `Alex requested ${newRequest.requestedDurationMins} minutes extra time for ${title}.`,
    type: 'PERMISSION_REQUEST',
    severity: 'medium',
    date: `${getTodayDateStr()} ${getCurrentTimeStr()}`,
    isResolved: false,
    relatedId: newRequest.id,
  });

  return res.status(201).json(newRequest);
});

// POST /api/permission-requests/:id/approve
router.post('/:id/approve', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const { durationMins } = req.body;

  const request = dbStore.getRequestById(id);
  if (!request) {
    return res.status(404).json({ error: 'Permission request not found.' });
  }

  const finalDuration = Number(durationMins) || request.requestedDurationMins || 30;

  const updatedReq = dbStore.updateRequest(id, {
    status: 'APPROVED',
    responseTime: new Date().toISOString(),
  });

  const startTime = Date.now();
  const endTime = startTime + finalDuration * 60 * 1000;

  const extraTimeSession: ExtraTimeSession = {
    id: `ext-${Date.now()}`,
    userId: request.userId,
    gameId: request.gameId,
    gameTitle: request.gameTitle,
    durationMinutes: finalDuration,
    startTime,
    endTime,
    status: 'ACTIVE',
  };

  dbStore.addExtraTimeSession(extraTimeSession);
  dbStore.updateGameLock(request.gameId, false);

  dbStore.addAlert({
    id: `alt-${Date.now()}`,
    title: 'Permission Approved',
    message: `Parent approved ${finalDuration} minutes extra time for ${request.gameTitle}.`,
    type: 'PERMISSION_REQUEST',
    severity: 'low',
    date: `${getTodayDateStr()} ${getCurrentTimeStr()}`,
    isResolved: true,
    relatedId: request.id,
  });

  return res.json({
    message: `Permission approved for ${finalDuration} minutes.`,
    request: updatedReq,
    extraTimeSession,
  });
});

// POST /api/permission-requests/:id/deny
router.post('/:id/deny', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const request = dbStore.getRequestById(id);
  if (!request) {
    return res.status(404).json({ error: 'Permission request not found.' });
  }

  const updatedReq = dbStore.updateRequest(id, {
    status: 'DENIED',
    responseTime: new Date().toISOString(),
  });

  dbStore.addAlert({
    id: `alt-${Date.now()}`,
    title: 'Permission Denied',
    message: `Parent denied extra time request for ${request.gameTitle}.`,
    type: 'PERMISSION_REQUEST',
    severity: 'low',
    date: `${getTodayDateStr()} ${getCurrentTimeStr()}`,
    isResolved: true,
    relatedId: request.id,
  });

  return res.json({
    message: 'Permission denied.',
    request: updatedReq,
  });
});

export default router;
