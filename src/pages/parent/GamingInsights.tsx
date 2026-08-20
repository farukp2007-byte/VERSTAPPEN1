import React, { useEffect, useState } from 'react';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { InsightsData } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { StatCard } from '../../components/common/StatCard';
import { TrendingUp, Clock, AlertTriangle, Calendar, Trophy, Sparkles } from 'lucide-react';

export const GamingInsights: React.FC = () => {
  const { refreshKey } = useDemo();
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadInsights() {
      try {
        const res = await api.getInsights();
        setData(res);
      } catch (err) {
        console.error('Error fetching gaming insights:', err);
      } finally {
        setLoading(false);
      }
    }
    loadInsights();
  }, [refreshKey]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Generating Gaming Insights analysis..." />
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
            title="Gaming Insights & Habit Analysis"
            onOpenMobile={() => setMobileOpen(true)}
          />

          <main className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Weekly Average"
                value={`${formatMins(data.weeklyAverageMins)}/day`}
                subtitle="7-day average per day"
                icon={Clock}
                iconColor="text-icy-DEFAULT"
              />

              <StatCard
                title="Weekday vs Weekend"
                value={`${formatMins(Math.round(data.weekdayTotalMins / 5))}/day`}
                subtitle={`Weekend avg: ${formatMins(Math.round(data.weekendTotalMins / 2))}/day`}
                icon={Calendar}
                iconColor="text-sky-400"
              />

              <StatCard
                title="Long Sessions (>90m)"
                value={`${data.longSessionsCount} Sessions`}
                subtitle="Continuous play events"
                icon={AlertTriangle}
                iconColor="text-amber-400"
                badge={{ text: 'Check Breaks', type: 'warning' }}
              />

              <StatCard
                title="Schedule Violations"
                value={`${data.scheduleViolationsCount} Violations`}
                subtitle="Played outside allowed times"
                icon={TrendingUp}
                iconColor="text-rose-400"
                badge={{ text: 'Monitored', type: 'danger' }}
              />
            </div>

            {/* Generated Insights Cards Grid */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-icy-DEFAULT" />
                <h3 className="text-base font-extrabold text-silver-light">Rule-Based Guardian Insights</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.insightsList.map(ins => (
                  <div key={ins.id} className="glass-card glass-card-hover rounded-2xl p-6 border border-steel-500/30 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <span className="text-xs font-bold text-silver-muted uppercase tracking-wider">{ins.type}</span>
                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${
                          ins.severity === 'warning'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : ins.severity === 'success'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-icy-DEFAULT/10 text-icy-DEFAULT border-icy-DEFAULT/30'
                        }`}>
                          {ins.badge}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold text-silver-light mb-2">{ins.title}</h4>
                      <p className="text-sm text-silver-muted font-medium leading-relaxed">{ins.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-border text-xs text-silver-text font-semibold flex items-center justify-between">
                      <span>Automated Analysis</span>
                      <span className="text-icy-DEFAULT">✓ Active Guardian Rule</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Gaming Hours Distribution */}
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-extrabold text-silver-light">Most Active Gaming Time Windows</h3>
              <p className="text-xs text-silver-muted font-medium">Hourly distribution of gaming sessions throughout the week</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {data.activeHours.map(item => (
                  <div key={item.hour} className="p-3 rounded-xl bg-navy-card border border-slate-border text-center">
                    <span className="text-xs font-bold text-silver-light block">{item.label}</span>
                    <span className="text-sm font-extrabold text-icy-DEFAULT block mt-1">{formatMins(item.mins)}</span>
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
