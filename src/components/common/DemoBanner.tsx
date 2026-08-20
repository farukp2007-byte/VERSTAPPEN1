import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDemo } from '../../context/DemoContext';
import { Sparkles, RefreshCw, Clock, FastForward, UserCheck } from 'lucide-react';

export const DemoBanner: React.FC = () => {
  const { isParent } = useAuth();
  const { resetDemoData, simulateTime, createTestRequest, fastForwardTimer } = useDemo();
  const [loading, setLoading] = useState(false);

  if (!isParent) {
    return (
      <div className="bg-navy-card/80 border-b border-slate-border px-4 py-2 text-xs flex items-center justify-between text-silver-muted">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-emerald-400">DEMO MODE ACTIVE</span>
          <span className="hidden sm:inline">| FamilyGuard Hackathon Live Engine</span>
        </div>
        <span className="text-silver-text font-medium">Child Portal View</span>
      </div>
    );
  }

  const handleAction = async (actionFn: () => Promise<void>) => {
    setLoading(true);
    try {
      await actionFn();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-navy-card via-slate-card to-navy-card border-b border-steel-500/30 px-4 py-2.5 text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-icy-glow opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-icy-DEFAULT"></span>
          </span>
          <span className="font-bold tracking-wide text-icy-DEFAULT flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> HACKATHON DEMO MODE
          </span>
          <span className="text-silver-muted hidden md:inline">| Parent Interactive Testing Controls</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            disabled={loading}
            onClick={() => handleAction(() => simulateTime('18:30'))}
            className="px-2.5 py-1 rounded-lg bg-navy-surface hover:bg-steel-700 text-silver-DEFAULT hover:text-white border border-slate-border flex items-center gap-1.5 transition-colors"
            title="Set simulated time to 6:30 PM (Within schedule)"
          >
            <Clock className="w-3 h-3 text-emerald-400" />
            <span>Simulate 6:30 PM</span>
          </button>

          <button
            disabled={loading}
            onClick={() => handleAction(() => simulateTime('19:30'))}
            className="px-2.5 py-1 rounded-lg bg-navy-surface hover:bg-steel-700 text-silver-DEFAULT hover:text-white border border-slate-border flex items-center gap-1.5 transition-colors"
            title="Set simulated time to 7:30 PM (Outside schedule)"
          >
            <Clock className="w-3 h-3 text-amber-400" />
            <span>Simulate 7:30 PM</span>
          </button>

          <button
            disabled={loading}
            onClick={() => handleAction(createTestRequest)}
            className="px-2.5 py-1 rounded-lg bg-navy-surface hover:bg-steel-700 text-silver-DEFAULT hover:text-white border border-slate-border flex items-center gap-1.5 transition-colors"
            title="Generate test permission request for Fortnite"
          >
            <UserCheck className="w-3 h-3 text-icy-DEFAULT" />
            <span>Test Request</span>
          </button>

          <button
            disabled={loading}
            onClick={() => handleAction(fastForwardTimer)}
            className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 font-medium transition-colors"
            title="Fast forward active countdown timer to zero to trigger auto-lock & alert"
          >
            <FastForward className="w-3 h-3 text-amber-400" />
            <span>Fast-Forward Timer</span>
          </button>

          <button
            disabled={loading}
            onClick={() => handleAction(resetDemoData)}
            className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 flex items-center gap-1.5 font-medium transition-colors"
            title="Reset database to original seed state"
          >
            <RefreshCw className={`w-3 h-3 text-rose-400 ${loading ? 'animate-spin' : ''}`} />
            <span>Reset Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
