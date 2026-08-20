import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';

interface GamingChartProps {
  data: {
    date: string;
    day: string;
    mins: number;
    hours: string;
    isOverLimit?: boolean;
  }[];
  dailyLimitMins?: number;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const h = Math.floor(item.mins / 60);
    const m = item.mins % 60;
    const duration = h > 0 ? `${h}h ${m}m` : `${m}m`;

    return (
      <div className="bg-navy-card/95 border border-slate-border p-3 rounded-xl shadow-xl text-xs backdrop-blur-md">
        <p className="font-bold text-silver-light">{item.date} ({item.day})</p>
        <p className="text-icy-DEFAULT font-semibold mt-1">Screen Time: {duration}</p>
        {item.isOverLimit && (
          <p className="text-rose-400 font-semibold mt-0.5">⚠️ Daily Limit Exceeded</p>
        )}
      </div>
    );
  }
  return null;
};

export const GamingChart: React.FC<GamingChartProps> = ({ data, dailyLimitMins = 120 }) => {
  return (
    <div className="w-full h-[260px] pt-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis
            dataKey="day"
            stroke="#E3DFCE"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: 'rgba(148, 177, 200, 0.3)' }}
          />
          <YAxis
            stroke="#E3DFCE"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: 'rgba(148, 177, 200, 0.3)' }}
            tickFormatter={(val) => `${Math.floor(val / 60)}h`}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={dailyLimitMins}
            stroke="#F43F5E"
            strokeDasharray="4 4"
            label={{ value: 'Daily Limit (2h)', fill: '#F43F5E', fontSize: 10, position: 'insideTopRight' }}
          />
          <Bar dataKey="mins" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => {
              const isOver = entry.mins > dailyLimitMins;
              return (
                <Cell
                  key={`cell-${index}`}
                  fill={isOver ? '#F43F5E' : '#94B1C8'}
                  style={{
                    filter: `drop-shadow(0 0 6px ${isOver ? 'rgba(244, 63, 94, 0.4)' : 'rgba(148, 177, 200, 0.4)'})`,
                  }}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
