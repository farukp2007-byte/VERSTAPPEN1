import React, { useEffect, useState } from 'react';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { Alert } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { AlertCard } from '../../components/cards/AlertCard';
import { Bell, Filter, CheckCircle2 } from 'lucide-react';

export const Alerts: React.FC = () => {
  const { refreshKey } = useDemo();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unresolved'>('all');

  useEffect(() => {
    async function loadAlerts() {
      try {
        const res = await api.getAlerts();
        setAlerts(res);
      } catch (err) {
        console.error('Error loading alerts:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAlerts();
  }, [refreshKey]);

  if (loading && alerts.length === 0) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Fetching Smart Alerts..." />
      </div>
    );
  }

  const filteredAlerts = filter === 'unresolved' ? alerts.filter(a => !a.isResolved) : alerts;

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
            title="Smart Guardian Alerts"
            onOpenMobile={() => setMobileOpen(true)}
          />

          <main className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
            {/* Filter controls */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-icy-DEFAULT" />
                <h3 className="text-base font-extrabold text-silver-light">System Activity Notifications</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-3 py-1.5 rounded-xl border font-bold text-xs transition-all ${
                    filter === 'all'
                      ? 'bg-steel-600 border-icy-DEFAULT text-white shadow-steel-glow'
                      : 'bg-navy-card border-slate-border text-silver-muted'
                  }`}
                >
                  All Alerts ({alerts.length})
                </button>
                <button
                  onClick={() => setFilter('unresolved')}
                  className={`px-3 py-1.5 rounded-xl border font-bold text-xs transition-all ${
                    filter === 'unresolved'
                      ? 'bg-steel-600 border-icy-DEFAULT text-white shadow-steel-glow'
                      : 'bg-navy-card border-slate-border text-silver-muted'
                  }`}
                >
                  Unresolved ({alerts.filter(a => !a.isResolved).length})
                </button>
              </div>
            </div>

            {/* Alerts List */}
            <div className="space-y-3">
              {filteredAlerts.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center text-silver-muted">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  <p className="font-semibold text-sm">No active alerts matching your filter.</p>
                </div>
              ) : (
                filteredAlerts.map(alert => (
                  <AlertCard key={alert.id} alert={alert} />
                ))
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
