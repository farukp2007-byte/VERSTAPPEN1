import React, { useState } from 'react';
import { Schedule } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { Clock, Calendar, Edit3, Trash2, CheckCircle, Power } from 'lucide-react';
import { Modal } from '../common/Modal';

interface ScheduleCardProps {
  schedule: Schedule;
  onUpdate?: () => void;
}

export const ScheduleCard: React.FC<ScheduleCardProps> = ({ schedule, onUpdate }) => {
  const { isParent } = useAuth();
  const { showToast, triggerRefresh } = useDemo();
  const [loading, setLoading] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Form states for edit modal
  const [name, setName] = useState(schedule.name);
  const [startTime, setStartTime] = useState(schedule.startTime);
  const [endTime, setEndTime] = useState(schedule.endTime);
  const [selectedDays, setSelectedDays] = useState<string[]>(schedule.days);

  const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const handleToggleEnable = async () => {
    if (!isParent) return;
    setLoading(true);
    try {
      await api.updateSchedule(schedule.id, { isEnabled: !schedule.isEnabled });
      showToast(`Schedule "${schedule.name}" ${!schedule.isEnabled ? 'enabled' : 'disabled'}`, 'info');
      triggerRefresh();
      if (onUpdate) onUpdate();
    } catch (err: any) {
      showToast(err.message || 'Failed to update schedule', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isParent) return;
    if (!confirm(`Are you sure you want to delete "${schedule.name}"?`)) return;

    setLoading(true);
    try {
      await api.deleteSchedule(schedule.id);
      showToast(`Schedule "${schedule.name}" deleted`, 'warning');
      triggerRefresh();
      if (onUpdate) onUpdate();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete schedule', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    setLoading(true);
    try {
      await api.updateSchedule(schedule.id, {
        name,
        startTime,
        endTime,
        days: selectedDays,
      });
      showToast(`✓ Schedule "${name}" updated successfully`, 'success');
      setEditModalOpen(false);
      triggerRefresh();
      if (onUpdate) onUpdate();
    } catch (err: any) {
      showToast(err.message || 'Failed to update schedule', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const format12H = (time24: string) => {
    const [h, m] = time24.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
  };

  return (
    <>
      <div className={`glass-card glass-card-hover rounded-2xl p-5 border transition-all ${
        schedule.isEnabled ? 'border-steel-500/30' : 'border-slate-border opacity-70'
      }`}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${
              schedule.isEnabled ? 'bg-steel-600/20 border-steel-500/40 text-icy-DEFAULT' : 'bg-navy-card border-slate-border text-silver-muted'
            }`}>
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-silver-light">{schedule.name}</h4>
              <span className="text-xs text-silver-muted font-medium capitalize">{schedule.type} Rule</span>
            </div>
          </div>

          {isParent && (
            <button
              disabled={loading}
              onClick={handleToggleEnable}
              className={`p-2 rounded-xl border transition-colors ${
                schedule.isEnabled
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                  : 'bg-slate-card border-slate-border text-silver-muted hover:text-white'
              }`}
              title={schedule.isEnabled ? 'Disable schedule' : 'Enable schedule'}
            >
              <Power className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Time Window */}
        <div className="mt-4 p-3 rounded-xl bg-navy-card/80 border border-slate-border flex items-center justify-between">
          <span className="text-xs text-silver-muted font-medium">Allowed Time Slot:</span>
          <span className="text-sm font-bold text-icy-DEFAULT font-mono">
            {format12H(schedule.startTime)} – {format12H(schedule.endTime)}
          </span>
        </div>

        {/* Active Days */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ALL_DAYS.map(day => {
            const isSelected = schedule.days.includes(day);
            return (
              <span
                key={day}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border ${
                  isSelected
                    ? 'bg-steel-600/30 text-sky-200 border-steel-500/40'
                    : 'bg-navy-card/40 text-silver-muted/50 border-slate-border/40'
                }`}
              >
                {day}
              </span>
            );
          })}
        </div>

        {/* Action Controls for Parent */}
        {isParent && (
          <div className="mt-4 pt-3 border-t border-slate-border/50 flex items-center justify-end gap-2">
            <button
              onClick={() => setEditModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-navy-surface hover:bg-steel-700 text-silver-light border border-slate-border text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            <button
              onClick={handleDelete}
              className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {/* Edit Schedule Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Edit Schedule: ${schedule.name}`}
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-silver-muted font-semibold mb-1">Schedule Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-navy-card border border-slate-border text-silver-light focus:outline-none focus:border-steel-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-silver-muted font-semibold mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-navy-card border border-slate-border text-silver-light focus:outline-none focus:border-steel-500"
              />
            </div>
            <div>
              <label className="block text-silver-muted font-semibold mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-navy-card border border-slate-border text-silver-light focus:outline-none focus:border-steel-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-silver-muted font-semibold mb-1.5">Applicable Days</label>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1.5 rounded-lg border font-bold text-xs transition-all ${
                    selectedDays.includes(day)
                      ? 'bg-steel-600 border-icy-DEFAULT text-white shadow-steel-glow'
                      : 'bg-navy-card border-slate-border text-silver-muted'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-border flex justify-end gap-3">
            <button
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-silver-muted hover:text-white"
            >
              Cancel
            </button>
            <button
              disabled={loading}
              onClick={handleSaveEdit}
              className="px-5 py-2 rounded-xl bg-steel-600 hover:bg-steel-500 text-white font-bold shadow-steel-glow"
            >
              Save Schedule
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};
