import { Router, Response } from 'express';
import { dbStore } from '../db/store';
import { requireAuth, requireParent, AuthRequest } from '../middleware/auth';
import { Schedule } from '../types';

const router = Router();

// GET /api/schedules
router.get('/', requireAuth, (_req: AuthRequest, res: Response) => {
  const schedules = dbStore.getSchedules();
  return res.json(schedules);
});

// POST /api/schedules
router.post('/', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const { name, days, startTime, endTime, type, isEnabled } = req.body;

  if (!name || !days || !startTime || !endTime) {
    return res.status(400).json({ error: 'name, days, startTime, and endTime are required.' });
  }

  const newSchedule: Schedule = {
    id: `sch-${Date.now()}`,
    name,
    days: Array.isArray(days) ? days : [days],
    type: type || 'custom',
    startTime,
    endTime,
    isEnabled: isEnabled !== undefined ? isEnabled : true,
  };

  const created = dbStore.addSchedule(newSchedule);

  dbStore.addAlert({
    id: `alt-${Date.now()}`,
    title: 'Smart Schedule Created',
    message: `Schedule "${name}" (${startTime} - ${endTime}) created by parent.`,
    type: 'PERMISSION_REQUEST',
    severity: 'low',
    date: new Date().toISOString().replace('T', ' ').substring(0, 16),
    isResolved: true,
  });

  return res.status(201).json(created);
});

// PUT /api/schedules/:id
router.put('/:id', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const updateData = req.body;

  const updated = dbStore.updateSchedule(id, updateData);
  if (!updated) {
    return res.status(404).json({ error: 'Schedule not found.' });
  }

  return res.json(updated);
});

// DELETE /api/schedules/:id
router.delete('/:id', requireAuth, requireParent, (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const deleted = dbStore.deleteSchedule(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Schedule not found.' });
  }
  return res.json({ message: 'Schedule deleted successfully', id });
});

export default router;
