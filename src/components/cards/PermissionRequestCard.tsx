import React, { useState } from 'react';
import { PermissionRequest } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { UserCheck, CheckCircle, XCircle, Clock } from 'lucide-react';

interface PermissionRequestCardProps {
  request: PermissionRequest;
  onActionComplete?: () => void;
}

export const PermissionRequestCard: React.FC<PermissionRequestCardProps> = ({
  request,
  onActionComplete,
}) => {
  const { isParent } = useAuth();
  const { showToast, triggerRefresh } = useDemo();
  const [loading, setLoading] = useState(false);

  const handleApprove = async (durationMins: number) => {
    if (!isParent) return;
    setLoading(true);
    try {
      await api.approvePermissionRequest(request.id, durationMins);
      showToast(`✓ Approved ${durationMins} minutes extra time for ${request.gameTitle}!`, 'success');
      triggerRefresh();
      if (onActionComplete) onActionComplete();
    } catch (err: any) {
      showToast(err.message || 'Failed to approve request', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeny = async () => {
    if (!isParent) return;
    setLoading(true);
    try {
      await api.denyPermissionRequest(request.id);
      showToast(`Permission request for ${request.gameTitle} denied`, 'warning');
      triggerRefresh();
      if (onActionComplete) onActionComplete();
    } catch (err: any) {
      showToast(err.message || 'Failed to deny request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-steel-500/40 shadow-steel-glow relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-steel-600/20 border border-steel-500/40 text-icy-DEFAULT">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-icy-DEFAULT uppercase tracking-wider">Pending Permission</span>
              <span className="text-xs text-silver-muted">• {request.requestTime ? new Date(request.requestTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}</span>
            </div>
            <h4 className="text-base font-extrabold text-silver-light mt-0.5">
              {request.childName} wants to play <span className="text-white underline decoration-icy-DEFAULT">{request.gameTitle}</span>
            </h4>
          </div>
        </div>

        <span className="px-3 py-1 text-xs font-bold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {request.requestedDurationMins}m Requested
        </span>
      </div>

      {/* Action buttons for parent */}
      {isParent && request.status === 'PENDING' && (
        <div className="mt-4 pt-3 border-t border-slate-border flex flex-wrap items-center justify-end gap-2.5">
          <button
            disabled={loading}
            onClick={() => handleApprove(30)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-emerald-500/20 flex items-center gap-1.5 transition-all"
          >
            <CheckCircle className="w-4 h-4" />
            <span>ALLOW 30 MIN</span>
          </button>

          <button
            disabled={loading}
            onClick={() => handleApprove(60)}
            className="px-4 py-2 rounded-xl bg-steel-600 hover:bg-steel-500 text-white font-bold text-xs shadow-steel-glow flex items-center gap-1.5 transition-all"
          >
            <CheckCircle className="w-4 h-4" />
            <span>ALLOW 1 HOUR</span>
          </button>

          <button
            disabled={loading}
            onClick={handleDeny}
            className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold text-xs flex items-center gap-1.5 transition-all"
          >
            <XCircle className="w-4 h-4" />
            <span>DENY</span>
          </button>
        </div>
      )}

      {request.status !== 'PENDING' && (
        <div className="mt-3 text-xs font-bold text-right">
          {request.status === 'APPROVED' ? (
            <span className="text-emerald-400">✓ Request Approved</span>
          ) : (
            <span className="text-rose-400">✗ Request Denied</span>
          )}
        </div>
      )}
    </div>
  );
};
