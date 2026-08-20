import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { DashboardData } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { StatCard } from '../../components/common/StatCard';
import { ProgressRing } from '../../components/common/ProgressRing';
import { GamingChart } from '../../components/common/GamingChart';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { CountdownTimer } from '../../components/cards/CountdownTimer';
import { PermissionRequestCard } from '../../components/cards/PermissionRequestCard';
import { AlertCard } from '../../components/cards/AlertCard';
import {
  Clock,
  Calendar,
  Gamepad2,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Sliders,
  CheckCircle,
  Sparkles,
} from 'lucide-react';

export const ParentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { refreshKey, triggerRefresh } = useDemo();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await api.getDashboard();
        setData(res);
      } catch (err) {
        console.error('Error fetching parent dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [refreshKey]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Fetching Parent Dashboard metrics..." />
      </div>
    );
  }

  const formatMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
  };

  const pendingRequests = data.requests.filter(r => r.status === 'PENDING');

  return (
    <div className="min-h-screen bg-navy-bg flex flex-col">
      <DemoBanner />

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block shrink-0">
          <Sidebar />
        </div>

        {/* Mobile Navigation Drawer */}
        <MobileNav isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <Header
            title="Parent Safety Dashboard"
            simulatedTime={data.simulatedTime}
            onOpenMobile={() => setMobileOpen(true)}
          />

          <main className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
            {/* Active Extra-Time Countdown Alert Banner */}
            {data.activeCountdown && (
              <CountdownTimer
                gameTitle={data.activeCountdown.gameTitle}
                remainingSeconds={data.activeCountdown.remainingSeconds}
                onExpire={triggerRefresh}
              />
            )}

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-navy-card to-slate-card border border-steel-500/30">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-icy-DEFAULT" />
                <span className="text-sm font-bold text-silver-light">Quick Parent Controls:</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => navigate('/parent/schedule')}
                  className="px-4 py-2 rounded-xl bg-steel-600 hover:bg-steel-500 text-white font-bold text-xs shadow-steel-glow flex items-center gap-1.5 transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Edit Schedule</span>
                </button>
                <button
                  onClick={() => navigate('/parent/game-control')}
                  className="px-4 py-2 rounded-xl bg-navy-surface hover:bg-steel-700 text-silver-light border border-slate-border font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Game Control</span>
                </button>
                <button
                  onClick={() => navigate('/parent/alerts')}
                  className="px-4 py-2 rounded-xl bg-navy-surface hover:bg-steel-700 text-silver-light border border-slate-border font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Review Requests ({data.pendingRequestsCount})</span>
                </button>
              </div>
            </div>

            {/* Pending Permission Requests Section (If Any) */}
            {pendingRequests.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Action Required: Pending Requests</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingRequests.map(req => (
                    <PermissionRequestCard key={req.id} request={req} onActionComplete={triggerRefresh} />
                  ))}
                </div>
              </div>
            )}

            {/* Metric Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Today's Gaming"
                value={formatMins(data.todayUsageMins)}
                subtitle={`Daily limit: ${formatMins(data.dailyLimitMins)}`}
                icon={Clock}
                iconColor={data.todayUsageMins > data.dailyLimitMins ? 'text-rose-400' : 'text-icy-DEFAULT'}
                badge={{
                  text: data.todayUsageMins > data.dailyLimitMins ? 'Exceeded' : `${formatMins(data.remainingTimeMins)} left`,
                  type: data.todayUsageMins > data.dailyLimitMins ? 'danger' : 'success',
                }}
              />

              <StatCard
                title="Weekly Average"
                value={`${formatMins(data.weeklyAverageMins)}/day`}
                subtitle="Calculated over 7 days"
                icon={TrendingUp}
                iconColor="text-sky-400"
                badge={{ text: 'Stable', type: 'info' }}
              />

              <StatCard
                title="Most Played Game"
                value={data.mostPlayedGame.title}
                subtitle={`${formatMins(data.mostPlayedGame.durationMins)} this week`}
                icon={Gamepad2}
                iconColor="text-emerald-400"
                onClick={() => navigate('/parent/game-control')}
                clickableText="View Game Stats"
              />

              <StatCard
                title="Healthy Gaming Score"
                value={`${data.healthyGamingScore} / 100`}
                subtitle={`Status: ${data.healthyStatus}`}
                icon={ShieldCheck}
                iconColor="text-emerald-400"
                badge={{ text: data.healthyStatus, type: data.healthyGamingScore >= 75 ? 'success' : 'warning' }}
                onClick={() => navigate('/parent/guardian')}
                clickableText="View Guardian Analysis"
              />
            </div>

            {/* Main Visual Section: 7-Day Chart & Progress Ring */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 7-Day Screen Time Chart (2 cols) */}
              <div className="lg:col-span-2 glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-extrabold text-silver-light">7-Day Screen Time Activity</h3>
                    <p className="text-xs text-silver-muted font-medium">Daily total gaming breakdown (Aug 14 – Aug 20)</p>
                  </div>
                  <button
                    onClick={() => navigate('/parent/screentime')}
                    className="text-xs font-bold text-steel-500 hover:text-icy-DEFAULT flex items-center gap-1 transition-colors"
                  >
                    <span>Full Analytics</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <GamingChart data={data.chartData} dailyLimitMins={data.dailyLimitMins} />
              </div>

              {/* Today's Limit Radial Ring Gauge (1 col) */}
              <div className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <h3 className="text-base font-extrabold text-silver-light mb-1">Today's Screen Time Usage</h3>
                <p className="text-xs text-silver-muted font-medium mb-6">Target: Stay under 2 hours daily limit</p>
                <ProgressRing
                  usedMins={data.todayUsageMins}
                  totalMins={data.dailyLimitMins}
                  size={190}
                />
                <div className="mt-6 w-full pt-4 border-t border-slate-border flex items-center justify-around text-xs">
                  <div>
                    <span className="text-silver-muted block font-medium">Played Today</span>
                    <span className="font-bold text-silver-light">{formatMins(data.todayUsageMins)}</span>
                  </div>
                  <div className="h-6 w-px bg-slate-border" />
                  <div>
                    <span className="text-silver-muted block font-medium">Remaining</span>
                    <span className="font-bold text-icy-DEFAULT">{formatMins(data.remainingTimeMins)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Grid: Game-wise usage & Recent Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Game-wise Usage Breakdown */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-silver-light">Game-wise Weekly Usage</h3>
                  <span className="text-xs text-silver-muted font-medium">Total: 11h 07m</span>
                </div>
                <div className="space-y-3">
                  {data.gameUsage.map(g => (
                    <div key={g.gameId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-silver-light">{g.gameTitle}</span>
                        <span className="text-silver-muted">{formatMins(g.mins)} ({g.percentage}%)</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-navy-card overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-steel-600 to-icy-DEFAULT"
                          style={{ width: `${Math.max(4, g.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latest Alerts */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-silver-light">Smart Guardian Alerts</h3>
                  <button
                    onClick={() => navigate('/parent/alerts')}
                    className="text-xs font-bold text-steel-500 hover:text-icy-DEFAULT flex items-center gap-1"
                  >
                    <span>View All Alerts</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-3">
                  {data.alerts.slice(0, 3).map(alert => (
                    <AlertCard key={alert.id} alert={alert} onResolve={triggerRefresh} />
                  ))}
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
