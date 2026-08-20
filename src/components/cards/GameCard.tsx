import React, { useState } from 'react';
import { Game } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { Gamepad2, Lock, Unlock, Play, ShieldAlert, Boxes, Trophy, Crosshair, Target, Users } from 'lucide-react';
import { Modal } from '../common/Modal';

interface GameCardProps {
  game: Game;
  onStatusChange?: () => void;
}

const iconMap: Record<string, any> = {
  Boxes,
  Trophy,
  Crosshair,
  Gamepad2,
  Target,
  Users,
};

export const GameCard: React.FC<GameCardProps> = ({ game, onStatusChange }) => {
  const { isParent } = useAuth();
  const { showToast, triggerRefresh } = useDemo();
  const [loading, setLoading] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestedDuration, setRequestedDuration] = useState<number>(30);

  const IconComponent = iconMap[game.icon] || Gamepad2;

  const handleToggleLock = async () => {
    setLoading(true);
    try {
      if (game.isLocked) {
        await api.unlockGame(game.id);
        showToast(`🔓 ${game.title} unlocked by parent`, 'success');
      } else {
        await api.lockGame(game.id);
        showToast(`🔒 ${game.title} locked by parent`, 'warning');
      }
      triggerRefresh();
      if (onStatusChange) onStatusChange();
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async () => {
    setLoading(true);
    try {
      await api.createPermissionRequest(game.id, game.title, requestedDuration);
      showToast(`Permission request sent for ${requestedDuration}m of ${game.title}!`, 'success');
      setRequestModalOpen(false);
      triggerRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to submit request', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
  };

  return (
    <>
      <div className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden">
        {/* Top Header */}
        <div>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-xl border ${
                game.isAvailable
                  ? 'bg-steel-600/20 border-steel-500/40 text-icy-DEFAULT'
                  : 'bg-navy-card border-slate-border text-silver-muted'
              }`}>
                <IconComponent className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-silver-light tracking-tight">{game.title}</h4>
                <p className="text-xs text-silver-muted font-medium">{game.category}</p>
              </div>
            </div>

            {/* Status Pill */}
            <span
              className={`px-3 py-1 text-xs font-bold rounded-full border flex items-center gap-1.5 ${
                game.isAvailable
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              }`}
            >
              {game.isAvailable ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  PLAYABLE
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3" />
                  LOCKED
                </>
              )}
            </span>
          </div>

          {/* Usage info */}
          <div className="mt-2 p-3 rounded-xl bg-navy-card/60 border border-slate-border/60 flex items-center justify-between text-xs">
            <span className="text-silver-muted font-medium">Today's Screen Time:</span>
            <span className="font-bold text-silver-light">{formatMins(game.todayUsageMins || 0)}</span>
          </div>

          {!game.isAvailable && game.lockReason && (
            <p className="mt-2.5 text-xs text-amber-400/90 font-medium flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{game.lockReason}</span>
            </p>
          )}
        </div>

        {/* Action Button Section */}
        <div className="mt-5 pt-3 border-t border-slate-border/60">
          {isParent ? (
            <button
              disabled={loading}
              onClick={handleToggleLock}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                game.isLocked
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20'
                  : 'bg-slate-card hover:bg-rose-600/30 text-rose-300 border border-rose-500/30'
              }`}
            >
              {game.isLocked ? (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlock Game</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Lock Game</span>
                </>
              )}
            </button>
          ) : (
            <div>
              {game.isAvailable ? (
                <button className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center gap-2 transition-all">
                  <Play className="w-4 h-4 fill-white" />
                  <span>🎮 PLAY NOW</span>
                </button>
              ) : (
                <button
                  onClick={() => setRequestModalOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-steel-600 hover:bg-steel-500 text-white shadow-steel-glow flex items-center justify-center gap-2 transition-all"
                >
                  <Lock className="w-4 h-4" />
                  <span>REQUEST PERMISSION</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Permission Request Modal for Child */}
      <Modal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        title={`Request Extra Time for ${game.title}`}
      >
        <div className="space-y-4">
          <p className="text-sm text-silver-muted">
            Select how much extra time you want to request from your parent:
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setRequestedDuration(30)}
              className={`p-4 rounded-xl border font-bold text-sm text-center transition-all ${
                requestedDuration === 30
                  ? 'bg-steel-600 border-icy-DEFAULT text-white shadow-steel-glow'
                  : 'bg-navy-card border-slate-border text-silver-muted hover:text-white'
              }`}
            >
              ⏱ 30 Minutes
            </button>
            <button
              onClick={() => setRequestedDuration(60)}
              className={`p-4 rounded-xl border font-bold text-sm text-center transition-all ${
                requestedDuration === 60
                  ? 'bg-steel-600 border-icy-DEFAULT text-white shadow-steel-glow'
                  : 'bg-navy-card border-slate-border text-silver-muted hover:text-white'
              }`}
            >
              ⏱ 1 Hour
            </button>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-border">
            <button
              onClick={() => setRequestModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-silver-muted hover:text-white"
            >
              Cancel
            </button>
            <button
              disabled={loading}
              onClick={handleSendRequest}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-steel-600 hover:bg-steel-500 text-white shadow-steel-glow"
            >
              Send Request
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};
