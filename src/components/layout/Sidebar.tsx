import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Clock,
  LineChart,
  CalendarDays,
  Gamepad2,
  Bell,
  ShieldCheck,
  Settings,
  LogOut,
  Shield,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const { isParent, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    if (onCloseMobile) onCloseMobile();
  };

  const parentNavItems = [
    { label: 'Dashboard', path: '/parent/dashboard', icon: LayoutDashboard },
    { label: 'Screen Time', path: '/parent/screentime', icon: Clock },
    { label: 'Gaming Insights', path: '/parent/insights', icon: LineChart },
    { label: 'Smart Schedule', path: '/parent/schedule', icon: CalendarDays },
    { label: 'Game Control', path: '/parent/game-control', icon: Gamepad2 },
    { label: 'Alerts', path: '/parent/alerts', icon: Bell },
    { label: 'Healthy Guardian', path: '/parent/guardian', icon: ShieldCheck },
    { label: 'Settings', path: '/parent/settings', icon: Settings },
  ];

  const childNavItems = [
    { label: 'Dashboard', path: '/child/dashboard', icon: LayoutDashboard },
    { label: 'My Games', path: '/child/games', icon: Gamepad2 },
    { label: 'Gaming Time', path: '/child/screentime', icon: Clock },
    { label: 'Requests', path: '/child/requests', icon: MessageSquare },
    { label: 'My Insights', path: '/child/insights', icon: Sparkles },
    { label: 'Settings', path: '/child/settings', icon: Settings },
  ];

  const navItems = isParent ? parentNavItems : childNavItems;

  return (
    <aside className="w-64 bg-navy-card/90 border-r border-slate-border flex flex-col justify-between h-full min-h-screen p-4 select-none backdrop-blur-lg">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-4 mb-4 border-b border-slate-border/60">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-steel-600 to-steel-700 shadow-steel-glow text-white">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-1">
              Family<span className="text-icy-DEFAULT">Guard</span>
            </h1>
            <p className="text-[10px] text-silver-muted font-medium leading-none">Gaming Safety Engine</p>
          </div>
        </div>

        {/* User Badge */}
        <div className="px-3 py-2.5 mb-6 rounded-xl bg-navy-surface border border-slate-border flex items-center gap-3">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
            alt="User Avatar"
            className="w-9 h-9 rounded-full border border-steel-500/50 object-cover"
          />
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-silver-light truncate">{user?.name}</h4>
            <span
              className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                isParent ? 'bg-steel-600/30 text-icy-DEFAULT border border-steel-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {user?.role} PORTAL
            </span>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? 'bg-steel-600 text-white shadow-steel-glow border border-icy-DEFAULT/30'
                      : 'text-silver-muted hover:text-white hover:bg-slate-card'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Logout */}
      <div className="pt-4 border-t border-slate-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 border border-transparent hover:border-rose-500/20 transition-all"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
