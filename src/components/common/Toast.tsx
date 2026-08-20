import React from 'react';
import { useDemo } from '../../context/DemoContext';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toasts, removeToast } = useDemo();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 pointer-events-none">
      {toasts.map(toast => {
        let bgClass = 'bg-slate-card border-steel-500 text-white';
        let Icon = Info;
        let iconColor = 'text-steel-500';

        if (toast.type === 'success') {
          bgClass = 'bg-navy-card border-emerald-500/50 text-emerald-100';
          Icon = CheckCircle;
          iconColor = 'text-emerald-400';
        } else if (toast.type === 'error') {
          bgClass = 'bg-navy-card border-rose-500/50 text-rose-100';
          Icon = XCircle;
          iconColor = 'text-rose-400';
        } else if (toast.type === 'warning') {
          bgClass = 'bg-navy-card border-amber-500/50 text-amber-100';
          Icon = AlertTriangle;
          iconColor = 'text-amber-400';
        } else {
          bgClass = 'bg-navy-card border-icy-DEFAULT/50 text-sky-100';
          Icon = Info;
          iconColor = 'text-icy-DEFAULT';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl border shadow-xl backdrop-blur-md transition-all duration-300 transform translate-y-0 ${bgClass}`}
          >
            <div className="flex items-center gap-3">
              <Icon className={`w-5 h-5 shrink-0 ${iconColor}`} />
              <p className="text-sm font-medium leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 text-silver-muted hover:text-white rounded-lg transition-colors ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
