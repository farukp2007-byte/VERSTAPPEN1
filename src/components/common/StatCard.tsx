import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  badge?: {
    text: string;
    type?: 'success' | 'warning' | 'info' | 'danger';
  };
  onClick?: () => void;
  clickableText?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = 'text-icy-DEFAULT',
  badge,
  onClick,
  clickableText,
}) => {
  return (
    <div
      onClick={onClick}
      className={`glass-card rounded-2xl p-5 relative overflow-hidden transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:border-steel-500/50 hover:shadow-icy-glow hover:-translate-y-0.5' : ''
      }`}
    >
      {/* Top right metallic shine accent */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full pointer-events-none" />

      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-semibold text-silver-muted tracking-wider uppercase">{title}</span>
        <div className="p-2.5 rounded-xl bg-navy-card border border-slate-border shadow-inner">
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>

      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl lg:text-3xl font-extrabold text-silver-light tracking-tight">{value}</h3>
        {badge && (
          <span
            className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
              badge.type === 'danger'
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                : badge.type === 'warning'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : badge.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-icy-DEFAULT/10 text-icy-DEFAULT border-icy-DEFAULT/30'
            }`}
          >
            {badge.text}
          </span>
        )}
      </div>

      {subtitle && <p className="mt-2 text-xs text-silver-muted font-medium">{subtitle}</p>}

      {onClick && clickableText && (
        <div className="mt-3 pt-2 border-t border-slate-border/50 flex items-center justify-between text-xs font-semibold text-steel-500 hover:text-icy-DEFAULT transition-colors">
          <span>{clickableText}</span>
          <span>→</span>
        </div>
      )}
    </div>
  );
};
