import React from 'react';

interface ProgressRingProps {
  usedMins: number;
  totalMins: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  usedMins,
  totalMins,
  size = 180,
  strokeWidth = 14,
  label,
  sublabel,
}) => {
  const percentage = Math.min(100, Math.round((usedMins / totalMins) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let strokeColor = '#38BDF8'; // Icy blue
  if (percentage >= 100) strokeColor = '#F43F5E'; // Rose / Red
  else if (percentage >= 80) strokeColor = '#F59E0B'; // Amber

  const formatTime = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1E293B"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
          style={{
            filter: `drop-shadow(0 0 8px ${strokeColor}66)`,
          }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-black text-white tracking-tight">
          {label || formatTime(usedMins)}
        </span>
        <span className="text-xs text-silver-muted font-medium mt-0.5">
          {sublabel || `/ ${formatTime(totalMins)} limit (${percentage}%)`}
        </span>
      </div>
    </div>
  );
};
