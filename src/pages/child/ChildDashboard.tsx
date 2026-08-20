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
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { GameCard } from '../../components/cards/GameCard';
import { CountdownTimer } from '../../components/cards/CountdownTimer';
import { Clock, Gamepad2, Lock, Play, Calendar, ShieldCheck, Sparkles } from 'lucide-react';

export const ChildDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { refreshKey, triggerRefresh } = useDemo();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadChildDashboard() {
      try {
        const res = await api.getDashboard();
        setData(res);
      } catch (err) {
        console.error('Error loading child dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadChildDashboard();
  }, [refreshKey]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Opening Alex's Gaming Portal..." />
      </div>
    );
  }

  const formatMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
  };

  const isAnyPlayable = data.games.some(g => g.isAvailable);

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
            title="Alex's Gaming Dashboard"
            simulatedTime={data.simulatedTime}
            onOpenMobile={() => setMobileOpen(true)}
          />

          <main className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
            {/* Active Extra Time Countdown Banner */}
            {data.activeCountdown && (
              <CountdownTimer
                gameTitle={data.activeCountdown.gameTitle}
                remainingSeconds={data.activeCountdown.remainingSeconds}
                onExpire={triggerRefresh}
              />
            )}

            {/* Overall Gaming Status Card */}
            <div className={`glass-card rounded-3xl p-6 border flex flex-col md:flex-row items-center justify-between gap-6 transition-all ${
              isAnyPlayable
                ? 'border-emerald-500/40 shadow-emerald-500/10'
                : 'border-rose-500/40 shadow-rose-500/10'
            }`}>
              <div className="flex items-center gap-4">
                <div className={`p-4 rounded-2xl border ${
                  isAnyPlayable
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                }`}>
                  {isAnyPlayable ? <Play className="w-8 h-8 fill-emerald-400" /> : <Lock className="w-8 h-8" />}
                </div>
                <div>
                  <span className="text-xs font-bold text-silver-muted uppercase tracking-wider">Current Gaming Status</span>
                  <h2 className="text-2xl font-extrabold text-silver-light mt-0.5">
                    {isAnyPlayable ? (
                      <span className="text-emerald-400 flex items-center gap-2">
                        🟢 Gaming Allowed
                      </span>
                    ) : (
                      <span className="text-rose-400 flex items-center gap-2">
                        🔒 Gaming Locked
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-silver-muted font-medium mt-1">
                    {isAnyPlayable
                      ? 'Enjoy your gaming! Remember to take breaks.'
                      : `Gaming locked (Simulated Time: ${data.simulatedTime || '7:30 PM'}). Outside allowed schedule or limit reached.`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate('/child/games')}
                  className="px-6 py-3 rounded-xl bg-steel-600 hover:bg-steel-500 text-white font-bold text-xs shadow-steel-glow flex items-center gap-2 transition-all"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>My Game Library</span>
                </button>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard
                title="Played Today"
                value={formatMins(data.todayUsageMins)}
                subtitle={`Out of ${formatMins(data.dailyLimitMins)} limit`}
                icon={Clock}
                iconColor="text-icy-DEFAULT"
              />
              <StatCard
                title="Remaining Time Today"
                value={formatMins(data.remainingTimeMins)}
                subtitle="Time before auto-lock"
                icon={Clock}
                iconColor="text-emerald-400"
              />
              <StatCard
                title="Today's Schedule Window"
                value="5:00 PM – 7:00 PM"
                subtitle="Weekday Gaming Window"
                icon={Calendar}
                iconColor="text-steel-500"
              />
            </div>

            {/* Game Cards Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-icy-DEFAULT" />
                  <h3 className="text-base font-extrabold text-silver-light">My Games & Availability</h3>
                </div>
                <button
                  onClick={() => navigate('/child/games')}
                  className="text-xs font-bold text-steel-500 hover:text-icy-DEFAULT"
                >
                  View All Games
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.games.map(game => (
                  <GameCard key={game.id} game={game} onStatusChange={triggerRefresh} />
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
