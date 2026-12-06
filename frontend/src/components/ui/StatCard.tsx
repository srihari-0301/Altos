import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'purple' | 'blue' | 'green' | 'amber';
}

const colorMap = {
  purple: {
    iconBg: 'rgba(124, 58, 237, 0.15)',
    iconColor: '#a78bfa',
    border: 'rgba(124, 58, 237, 0.25)',
  },
  blue: {
    iconBg: 'rgba(59, 130, 246, 0.15)',
    iconColor: '#60a5fa',
    border: 'rgba(59, 130, 246, 0.25)',
  },
  green: {
    iconBg: 'rgba(16, 185, 129, 0.15)',
    iconColor: '#34d399',
    border: 'rgba(16, 185, 129, 0.25)',
  },
  amber: {
    iconBg: 'rgba(245, 158, 11, 0.15)',
    iconColor: '#fbbf24',
    border: 'rgba(245, 158, 11, 0.25)',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  color = 'purple',
}) => {
  const theme = colorMap[color];

  return (
    <div
      className="p-5 rounded-2xl flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
      style={{
        background: '#0d1117',
        border: `1px solid ${theme.border}`,
        boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.4)',
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium" style={{ color: '#8b949e' }}>{title}</span>
        <div
          className="p-2.5 rounded-xl flex items-center justify-center"
          style={{ background: theme.iconBg }}
        >
          <Icon size={18} style={{ color: theme.iconColor }} />
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold tracking-tight" style={{ color: '#f0f6fc' }}>
          {value}
        </div>
        {subtext && (
          <p className="text-xs mt-1" style={{ color: '#8b949e' }}>
            {subtext}
          </p>
        )}
      </div>
    </div>
  );
};
