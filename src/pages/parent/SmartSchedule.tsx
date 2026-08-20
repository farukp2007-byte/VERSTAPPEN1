import React, { useEffect, useState } from 'react';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { Schedule } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ScheduleCard } from '../../components/cards/ScheduleCard';
import { Modal } from '../../components/common/Modal';
import { Calendar, Plus, Clock, Sparkles } from 'lucide-react';

export const SmartSchedule: React.FC = () => {
  const { refreshKey, showToast, triggerRefresh } = useDemo();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // New Schedule Form States
  const [name, setName] = useState('');
  const [startTime, setStartTime] = useState('17:00');
  const [endTime, setEndTime] = useState('19:00');
  const [selectedDays, setSelectedDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [scheduleType, setScheduleType] = useState<'weekday' | 'weekend' | 'custom'>('weekday');

  const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  useEffect(() => {
    async function loadSchedules() {
      try {
        const res = await api.getSchedules();
        setSchedules(res);
      } catch (err) {
        console.error('Error fetching schedules:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSchedules();
  }, [refreshKey]);

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleCreateSchedule = async () => {
    if (!name.trim()) {
      showToast('Please enter a schedule name', 'warning');
      return;
    }

    setLoading(true);
    try {
      await api.createSchedule({
        name,
        startTime,
        endTime,
        days: selectedDays,
        type: scheduleType,
        isEnabled: true,
      });
      showToast(`✓ Schedule "${name}" created successfully!`, 'success');
      setCreateModalOpen(false);
      setName('');
      triggerRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to create schedule', 'error');
    } flex: {
      setLoading(false);
    }
  };

  if (loading && schedules.length === 0) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Loading Smart Schedule rules..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-bg flex flex-col">
      <DemoBanner />

      <div className="flex flex-1">
        <div className="hidden lg:block shrink-0">
          <Sidebar />
        </div>

        <MobileNav isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex-1 flex flex-col min-w-0">
          <Header
            title="Smart Schedule Management"
            onOpenMobile={() => setMobileOpen(true)}
          />

          <main className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
            {/* Top Info Banner */}
            <div className="glass-card rounded-2xl p-6 border border-steel-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-5 h-5 text-icy-DEFAULT" />
                  <h3 className="text-lg font-bold text-silver-light">Automated Gaming Windows</h3>
                </div>
                <p className="text-xs text-silver-muted font-medium">
                  Schedules dictate when child devices can play games. Games lock automatically when schedules end.
                </p>
              </div>

              <button
                onClick={() => setCreateModalOpen(true)}
                className="px-5 py-3 rounded-xl bg-steel-600 hover:bg-steel-500 text-white font-bold text-xs shadow-steel-glow flex items-center justify-center gap-2 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Schedule</span>
              </button>
            </div>

            {/* Schedules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {schedules.map(sch => (
                <ScheduleCard key={sch.id} schedule={sch} onUpdate={triggerRefresh} />
              ))}
            </div>
          </main>
        </div>
      </div>

      {/* Create Schedule Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Smart Gaming Schedule"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-silver-muted font-semibold mb-1">Schedule Name</label>
            <input
              type="text"
              placeholder="e.g. After School Gaming"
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
              onClick={() => setCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl text-silver-muted hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateSchedule}
              className="px-5 py-2 rounded-xl bg-steel-600 hover:bg-steel-500 text-white font-bold shadow-steel-glow"
            >
              Create Schedule
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
