import React, { useEffect, useState } from 'react';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { HealthScoreData } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ShieldCheck, AlertCircle, CheckCircle, Lightbulb, ArrowUpRight, TrendingDown } from 'lucide-react';

export const HealthyGuardian: React.FC = () => {
  const { refreshKey } = useDemo();
  const [data, setData] = useState<HealthScoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadHealthScore() {
      try {
        const res = await api.getHealthScore();
        setData(res);
      } catch (err) {
        console.error('Error fetching healthy guardian score:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHealthScore();
  }, [refreshKey]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Evaluating Healthy Gaming Guardian Index..." />
      </div>
    );
  }

  let statusBadgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  if (data.score < 60) statusBadgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  else if (data.score < 75) statusBadgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/30';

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
            title="Healthy Gaming Guardian"
            onOpenMobile={() => setMobileOpen(true)}
          />

          <main className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
            {/* Main Score Hero Display */}
            <div className="glass-card rounded-3xl p-8 border border-steel-500/40 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-steel-600/20 border border-steel-500/40 text-icy-DEFAULT text-xs font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Rule-Based Health Guardian Engine</span>
                </div>
                <h2 className="text-3xl font-black text-white tracking-tight">Healthy Gaming Index</h2>
                <p className="text-sm text-silver-muted font-medium leading-relaxed">
                  Calculated dynamically based on screen time compliance, schedule adherence, continuous play durations, and extra-time request frequency.
                </p>
              </div>

              {/* Large Score Circle Badge */}
              <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-navy-card/90 border border-steel-500/30 shadow-steel-glow min-w-[220px]">
                <span className="text-6xl font-black text-silver-light tracking-tight icy-glow-text">
                  {data.score} <span className="text-2xl text-silver-muted font-normal">/ 100</span>
                </span>
                <span className={`mt-3 px-4 py-1 text-xs font-extrabold rounded-full border uppercase tracking-wider ${statusBadgeColor}`}>
                  {data.status} HABITS
                </span>
              </div>
            </div>

            {/* Score Deduction Breakdown & Recommendations Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Breakdown List */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-border pb-3">
                  <h3 className="text-base font-extrabold text-silver-light">Transparent Score Breakdown</h3>
                  <span className="text-xs text-silver-muted font-semibold">100 Max Base Points</span>
                </div>

                <div className="space-y-3">
                  {data.breakdown.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-navy-card border border-slate-border flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-silver-light">{item.factor}</h4>
                        </div>
                        <p className="text-xs text-silver-muted font-medium mt-1">{item.description}</p>
                      </div>

                      <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg shrink-0 ${
                        item.points < 0 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        {item.points === 0 ? '0 pts' : `${item.points} pts`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations Card */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-border pb-3">
                  <Lightbulb className="w-5 h-5 text-amber-400" />
                  <h3 className="text-base font-extrabold text-silver-light">Automated Guardian Recommendations</h3>
                </div>

                <div className="space-y-3">
                  {data.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-navy-card border border-slate-border/80 flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <p className="text-xs text-silver-light font-medium leading-relaxed mt-0.5">{rec}</p>
                    </div>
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
