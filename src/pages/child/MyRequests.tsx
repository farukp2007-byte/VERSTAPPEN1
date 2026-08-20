import React, { useEffect, useState } from 'react';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { PermissionRequest } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { MessageSquare, Clock, CheckCircle2, XCircle } from 'lucide-react';

export const MyRequests: React.FC = () => {
  const { refreshKey } = useDemo();
  const [requests, setRequests] = useState<PermissionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadRequests() {
      try {
        const res = await api.getPermissionRequests();
        setRequests(res);
      } catch (err) {
        console.error('Error loading requests:', err);
      } finally {
        setLoading(false);
      }
    }
    loadRequests();
  }, [refreshKey]);

  if (loading && requests.length === 0) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Fetching permission requests status..." />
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
          <Header title="My Permission Requests" onOpenMobile={() => setMobileOpen(true)} />

          <main className="p-4 lg:p-8 space-y-6 max-w-4xl mx-auto w-full">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-icy-DEFAULT" />
              <h3 className="text-base font-extrabold text-silver-light">Submitted Permission Requests</h3>
            </div>

            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="glass-card rounded-2xl p-8 text-center text-silver-muted text-xs">
                  You have not submitted any permission requests yet.
                </div>
              ) : (
                requests.map(req => (
                  <div key={req.id} className="glass-card rounded-2xl p-5 border border-slate-border flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-silver-light">{req.gameTitle}</h4>
                        <span className="text-xs text-silver-muted">• {req.requestedDurationMins} minutes</span>
                      </div>
                      <p className="text-xs text-silver-muted mt-1">Requested by Alex</p>
                    </div>

                    <div>
                      {req.status === 'PENDING' && (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Pending Parent Approval
                        </span>
                      )}
                      {req.status === 'APPROVED' && (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                        </span>
                      )}
                      {req.status === 'DENIED' && (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> Denied
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
