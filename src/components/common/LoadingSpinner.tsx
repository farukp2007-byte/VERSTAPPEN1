import React from 'react';
import { Shield } from 'lucide-react';

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading FamilyGuard...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 min-h-[300px]">
      <div className="relative flex items-center justify-center">
        <div className="w-14 h-14 rounded-full border-2 border-slate-border border-t-icy-DEFAULT animate-spin"></div>
        <Shield className="w-6 h-6 text-icy-DEFAULT absolute" />
      </div>
      <p className="mt-4 text-sm font-medium text-silver-muted animate-pulse">{message}</p>
    </div>
  );
};
