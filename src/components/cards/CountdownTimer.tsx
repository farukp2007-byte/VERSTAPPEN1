import React, { useState, useEffect } from 'react';
import { Clock, ShieldAlert } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';

interface CountdownTimerProps {
  gameTitle: string;
  remainingSeconds: number;
  onExpire?: () => void;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  gameTitle,
  remainingSeconds: initialSeconds,
  onExpire,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);
  const { triggerRefresh } = useDemo();

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      if (onExpire) onExpire();
      return;
    }

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          triggerRefresh();
          if (onExpire) onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft, triggerRefresh, onExpire]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const isWarning = secondsLeft < 300; // less than 5 mins

  return (
    <div className={`p-4 rounded-xl border backdrop-blur-md flex items-center justify-between shadow-lg transition-all ${
      isWarning
        ? 'bg-rose-500/10 border-rose-500/40 text-rose-200 animate-pulse'
        : 'bg-navy-card/90 border-steel-500/40 text-sky-100 shadow-steel-glow'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-lg ${isWarning ? 'bg-rose-500/20 text-rose-400' : 'bg-steel-600/20 text-icy-DEFAULT'}`}>
          {isWarning ? <ShieldAlert className="w-5 h-5" /> : <Clock className="w-5 h-5 animate-spin-slow" />}
        </div>
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-silver-muted">Active Extra Time</span>
          <h4 className="text-sm font-bold text-silver-light">{gameTitle} Unlocked</h4>
        </div>
      </div>

      <div className="text-right">
        <span className="text-2xl font-black font-mono tracking-wider text-icy-DEFAULT icy-glow-text">
          {formattedTime}
        </span>
        <p className="text-[10px] text-silver-muted font-medium">Session auto-locks at 00:00</p>
      </div>
    </div>
  );
};
