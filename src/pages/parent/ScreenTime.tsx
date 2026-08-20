import React, { useEffect, useState } from 'react';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { DashboardData, GamingSession } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { StatCard } from '../../components/common/StatCard';
import { GamingChart } from '../../components/common/GamingChart';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Clock, Calendar, Gamepad2, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const ScreenTime: React.FC = () => {
  const { refreshKey } = useDemo();
  const [data, setData] = useState<DashboardData | null>(null);
  const [sessions, setSessions] = useState<GamingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadScreenTime() {
      try {
        const [dashRes, sessRes] = await Promise.all([
          api.getDashboard(),
          api.getGamingSessions(),
        ]);
        setData(dashRes);
        setSessions(sessRes);
      } catch (err) {
        console.error('Error fetching screen time data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadScreenTime();
  }, [refreshKey]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Calculating Screen Time analytics..." />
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
          <Header
            title="Screen Time Analytics"
            simulatedTime={data.simulatedTime}
            onOpenMobile={() => setMobileOpen(true)}
          />

          <main className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Today's Screen Time"
                value={formatMins(data.todayUsageMins)}
                subtitle="Calculated from active sessions"
                icon={Clock}
                iconColor="text-icy-DEFAULT"
              />
              <StatCard
                title="Daily Target Limit"
                value={formatMins(data.dailyLimitMins)}
                subtitle="Max allowed per day"
                icon={Calendar}
                iconColor="text-steel-500"
              />
              <StatCard
                title="Time Remaining Today"
                value={formatMins(data.remainingTimeMins)}
                subtitle="Remaining before auto-lock"
                icon={Clock}
                iconColor="text-emerald-400"
              />
              <StatCard
                title="Weekly Daily Average"
                value={`${formatMins(data.weeklyAverageMins)}/day`}
                subtitle="7-day moving average"
                icon={Gamepad2}
                iconColor="text-sky-400"
              />
            </div>

            {/* 7-Day Chart */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-extrabold text-silver-light">7-Day Screen Time Trend</h3>
                  <p className="text-xs text-silver-muted font-medium">Daily usage breakdown across all games</p>
                </div>
              </div>
              <GamingChart data={data.chartData} dailyLimitMins={data.dailyLimitMins} />
            </div>

            {/* Game-wise Usage & Sessions Table */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Game-wise Usage Card */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-extrabold text-silver-light">Game-wise Distribution</h3>
                <div className="space-y-4">
                  {data.gameUsage.map(g => (
                    <div key={g.gameId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-silver-light">{g.gameTitle}</span>
                        <span className="text-icy-DEFAULT">{formatMins(g.mins)}</span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-navy-card overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-steel-600 to-icy-DEFAULT"
                          style={{ width: `${Math.max(5, g.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comprehensive Gaming Session History Table */}
              <div className="lg:col-span-2 glass-card rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-extrabold text-silver-light">Recent Gaming Sessions Log</h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-border text-silver-muted font-semibold">
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Game</th>
                        <th className="pb-3">Duration</th>
                        <th className="pb-3">Start Time</th>
                        <th className="pb-3 text-right">Schedule Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-border/50">
                      {sessions.slice().reverse().map(sess => (
                        <tr key={sess.id} className="hover:bg-slate-card/50 transition-colors">
                          <td className="py-3 font-medium text-silver-light">{sess.displayDate || sess.date}</td>
                          <td className="py-3 font-bold text-white">{sess.gameTitle}</td>
                          <td className="py-3 font-semibold text-icy-DEFAULT">{formatMins(sess.durationMinutes)}</td>
                          <td className="py-3 text-silver-muted">{sess.startTimeStr}</td>
                          <td className="py-3 text-right">
                            {sess.isOutsideSchedule ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                                <ShieldAlert className="w-3 h-3" /> Outside Schedule
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                <CheckCircle2 className="w-3 h-3" /> Within Schedule
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
