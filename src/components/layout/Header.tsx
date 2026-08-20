import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Menu, Shield, Clock, Sparkles } from 'lucide-react';

interface HeaderProps {
  title?: string;
  onOpenMobile?: () => void;
  simulatedTime?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'FamilyGuard Dashboard',
  onOpenMobile,
  simulatedTime = '18:10',
}) => {
  const { user, isParent } = useAuth();

  const formatTime12H = (time24: string) => {
    if (!time24) return '6:10 PM';
    const [h, m] = time24.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
  };

  return (
    <header className="sticky top-0 z-30 bg-navy-bg/80 backdrop-blur-md border-b border-slate-border px-4 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobile}
            className="lg:hidden p-2 rounded-xl bg-slate-card text-silver-muted hover:text-white border border-slate-border"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h2 className="text-lg lg:text-xl font-black text-silver-light tracking-tight">{title}</h2>
            <p className="text-xs text-silver-muted hidden sm:block font-medium">
              Monitor. Understand. Control. Build Healthy Gaming Habits.
            </p>
          </div>
        </div>

        {/* Right: Info & Status */}
        <div className="flex items-center gap-3">
          {/* Simulated Time Indicator */}
          <div className="px-3 py-1.5 rounded-xl bg-navy-card border border-slate-border flex items-center gap-2 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-icy-DEFAULT" />
            <span className="text-silver-muted hidden sm:inline">Simulated Time:</span>
            <span className="font-bold text-icy-DEFAULT">{formatTime12H(simulatedTime)}</span>
          </div>

          {/* User Tag */}
          <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-card border border-slate-border">
            <Shield className={`w-4 h-4 ${isParent ? 'text-steel-500' : 'text-emerald-400'}`} />
            <span className="text-xs font-bold text-silver-light">{user?.name}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
