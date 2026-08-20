import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Settings as SettingsIcon, Shield, Bell, Lock } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user } = useAuth();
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
          <Header title="Parent Account & System Settings" onOpenMobile={() => setMobileOpen(true)} />

          <main className="p-4 lg:p-8 space-y-6 max-w-4xl mx-auto w-full">
            <div className="glass-card rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-border pb-4">
                <SettingsIcon className="w-6 h-6 text-icy-DEFAULT" />
                <div>
                  <h3 className="text-lg font-bold text-silver-light">Parent Account Profile</h3>
                  <p className="text-xs text-silver-muted font-medium">Configured preferences for Sarah Mitchell</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-navy-card border border-slate-border">
                  <span className="text-silver-muted block mb-1">Account Holder</span>
                  <span className="text-sm font-bold text-white">{user?.name}</span>
                </div>
                <div className="p-4 rounded-xl bg-navy-card border border-slate-border">
                  <span className="text-silver-muted block mb-1">Parent Email</span>
                  <span className="text-sm font-bold text-white">{user?.email}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-border space-y-3 text-xs">
                <h4 className="font-bold text-silver-light flex items-center gap-2">
                  <Shield className="w-4 h-4 text-steel-500" />
                  <span>Security & Protection Thresholds</span>
                </h4>
                <div className="p-4 rounded-xl bg-navy-card border border-slate-border flex items-center justify-between">
                  <div>
                    <span className="font-bold text-silver-light block">Daily Screen Time Limit</span>
                    <span className="text-silver-muted">Max total gaming allowed per day</span>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-steel-600/20 text-icy-DEFAULT font-bold border border-steel-500/30">
                    2 Hours (120 min)
                  </span>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
