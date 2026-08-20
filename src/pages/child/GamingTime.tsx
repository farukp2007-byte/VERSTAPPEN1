import React, { useEffect, useState } from 'react';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { DashboardData, GamingSession } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { StatCard } from '../../components/common/StatCard';
import { GamingChart } from '../../components/common/GamingChart';
import { Clock, Calendar, CheckCircle2, ShieldAlert } from 'lucide-react';

export const GamingTime: React.FC = () => {
  const { refreshKey } = useDemo();
  const [data, setData] = useState<DashboardData | null>(null);
  const [sessions, setSessions] = useState<GamingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadGamingTime() {
      try {
        const [dashRes, sessRes] = await Promise.all([
          api.getDashboard(),
          api.getGamingSessions(),
        ]);
        setData(dashRes);
        setSessions(sessRes);
      } catch (err) {
        console.error('Error loading child gaming time:', err);
      } finally {
        setLoading(false);
      }
    }
    loadGamingTime();
  }, [refreshKey]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Calculating your screen time history..." />
      </div>
    );
  }

  const formatMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
  };

  return (
    <div className="min-h-screen bg-navy-bg flex flex-col">
      <DemoBanner />

      <div className="flex flex-1">
        <div className="hidden lg:block shrink-0">
          <Sidebar />
        </div>

        <MobileNav isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex-1 flex flex-col min-w-0">
          <Header title="My Gaming Time Log" onOpenMobile={() => setMobileOpen(true)} />

          <main className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                title="Played Today"
                value={formatMins(data.todayUsageMins)}
                subtitle="Total today"
                icon={Clock}
                iconColor="text-icy-DEFAULT"
              />
              <StatCard
                title="Remaining Today"
                value={formatMins(data.remainingTimeMins)}
                subtitle="Time left under limit"
                icon={Clock}
                iconColor="text-emerald-400"
              />
              <StatCard
                title="Daily Limit"
                value={formatMins(data.dailyLimitMins)}
                subtitle="Target daily limit"
                icon={Calendar}
                iconColor="text-steel-500"
              />
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-base font-extrabold text-silver-light mb-4">My Weekly Gaming Activity</h3>
              <GamingChart data={data.chartData} dailyLimitMins={data.dailyLimitMins} />
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-extrabold text-silver-light">My Session History</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-border text-silver-muted font-semibold">
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Game</th>
                      <th className="pb-3">Duration</th>
                      <th className="pb-3">Start Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-border/50">
                    {sessions.slice().reverse().map(sess => (
                      <tr key={sess.id} className="hover:bg-slate-card/50 transition-colors">
                        <td className="py-3 font-medium text-silver-light">{sess.displayDate || sess.date}</td>
                        <td className="py-3 font-bold text-white">{sess.gameTitle}</td>
                        <td className="py-3 font-semibold text-icy-DEFAULT">{formatMins(sess.durationMinutes)}</td>
                        <td className="py-3 text-silver-muted">{sess.startTimeStr}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
