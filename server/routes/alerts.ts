import { Router, Response } from 'express';
import { dbStore } from '../db/store';
import { requireAuth, requireParent, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/alerts
router.get('/', requireAuth, (_req: AuthRequest, res: Response) => {
  const alerts = dbStore.getAlerts();
  return res.json(alerts);
});

// POST /api/alerts/:id/resolve
router.post('/:id/resolve', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const resolved = dbStore.resolveAlert(id);
  if (!resolved) {
    return res.status(404).json({ error: 'Alert not found.' });
  }
  return res.json(resolved);
});

// DELETE /api/alerts/:id
router.delete('/:id', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const deleted = dbStore.deleteAlert(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Alert not found.' });
  }
  return res.json({ message: 'Alert deleted successfully', id });
});

export default router;
