import React from 'react';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Sparkles, Trophy, Smile, Shield } from 'lucide-react';

export const MyInsights: React.FC = () => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-navy-bg flex flex-col">
      <DemoBanner />

      <div className="flex flex-1">
        <div className="hidden lg:block shrink-0">
          <Sidebar />
        </div>

        <MobileNav isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex-1 flex flex-col min-w-0">
          <Header title="My Gaming Habit Tips" onOpenMobile={() => setMobileOpen(true)} />

          <main className="p-4 lg:p-8 space-y-6 max-w-4xl mx-auto w-full">
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-icy-DEFAULT" />
                <h3 className="text-base font-bold text-silver-light">Healthy Gaming Champion Tips</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-navy-card border border-slate-border">
                  <Trophy className="w-5 h-5 text-amber-400 mb-2" />
                  <h4 className="font-bold text-silver-light mb-1">Take 15-Minute Stretch Breaks</h4>
                  <p className="text-silver-muted">Standing up and resting your eyes every hour helps keep your brain energized!</p>
                </div>
                <div className="p-4 rounded-xl bg-navy-card border border-slate-border">
                  <Smile className="w-5 h-5 text-emerald-400 mb-2" />
                  <h4 className="font-bold text-silver-light mb-1">Balance Gaming with Homework</h4>
                  <p className="text-silver-muted">Finish school assignments early to earn smooth weekend gaming windows!</p>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
