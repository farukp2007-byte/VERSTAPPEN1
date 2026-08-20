import React, { useState } from 'react';
import { Alert } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { AlertTriangle, Clock, ShieldAlert, Moon, TrendingUp, UserCheck, CheckCircle2, Trash2, ShieldX } from 'lucide-react';

interface AlertCardProps {
  alert: Alert;
  onResolve?: () => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({ alert, onResolve }) => {
  const { isParent } = useAuth();
  const { showToast, triggerRefresh } = useDemo();
  const [loading, setLoading] = useState(false);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'WARNING_15M':
        return <Clock className="w-5 h-5 text-amber-400" />;
      case 'LIMIT_EXCEEDED':
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      case 'SCHEDULE_VIOLATION':
        return <ShieldX className="w-5 h-5 text-rose-400" />;
      case 'LATE_NIGHT':
        return <Moon className="w-5 h-5 text-indigo-400" />;
      case 'USAGE_INCREASE':
        return <TrendingUp className="w-5 h-5 text-sky-400" />;
      case 'PERMISSION_REQUEST':
        return <UserCheck className="w-5 h-5 text-icy-DEFAULT" />;
      case 'EXTRA_TIME_ENDED':
        return <ShieldAlert className="w-5 h-5 text-amber-400" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    }
  };

  const handleResolve = async () => {
    if (!isParent) return;
    setLoading(true);
    try {
      await api.resolveAlert(alert.id);
      showToast('Alert marked as resolved', 'success');
      triggerRefresh();
      if (onResolve) onResolve();
    } catch (err: any) {
      showToast(err.message || 'Failed to resolve alert', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isParent) return;
    setLoading(true);
    try {
      await api.deleteAlert(alert.id);
      showToast('Alert deleted', 'info');
      triggerRefresh();
      if (onResolve) onResolve();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete alert', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`glass-card rounded-2xl p-4 border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
      alert.isResolved ? 'opacity-60 border-slate-border' : 'border-steel-500/30'
    }`}>
      <div className="flex items-start gap-3.5">
        <div className={`p-2.5 rounded-xl border shrink-0 ${
          alert.severity === 'high'
            ? 'bg-rose-500/10 border-rose-500/30'
            : alert.severity === 'medium'
            ? 'bg-amber-500/10 border-amber-500/30'
            : 'bg-steel-500/10 border-steel-500/30'
        }`}>
          {getAlertIcon(alert.type)}
        </div>

        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-bold text-silver-light">{alert.title}</h4>
            <span className="text-[11px] text-silver-muted font-medium">• {alert.date}</span>
            {alert.isResolved && (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Resolved
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-silver-muted font-medium">{alert.message}</p>
        </div>
      </div>

      {isParent && (
        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          {!alert.isResolved && (
            <button
              disabled={loading}
              onClick={handleResolve}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Resolve</span>
            </button>
          )}
          <button
            disabled={loading}
            onClick={handleDelete}
            className="p-1.5 rounded-lg bg-slate-card hover:bg-rose-500/20 text-silver-muted hover:text-rose-400 border border-slate-border transition-colors"
            title="Delete Alert"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
