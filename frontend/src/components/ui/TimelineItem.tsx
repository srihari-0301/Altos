import React from 'react';
import { CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import type { TimelineItem as TimelineItemType } from '../../store/altosStore';

interface Props {
  item: TimelineItemType;
}

export const TimelineItem: React.FC<Props> = ({ item }) => {
  const getStatusIcon = () => {
    switch (item.status) {
      case 'running':
        return <Loader2 size={16} className="animate-spin text-blue-400" />;
      case 'done':
        return <CheckCircle2 size={16} className="text-emerald-400" />;
      case 'failed':
        return <AlertCircle size={16} className="text-rose-400" />;
      default:
        return <Clock size={16} className="text-slate-500" />;
    }
  };

  const getBorderColor = () => {
    switch (item.status) {
      case 'running':
        return '#3b82f6';
      case 'done':
        return '#10b981';
      case 'failed':
        return '#ef4444';
      default:
        return '#30363d';
    }
  };

  return (
    <div
      className="p-3.5 rounded-xl flex items-start gap-3 transition-all duration-200"
      style={{
        background: '#161b22',
        border: `1px solid ${getBorderColor()}`,
      }}
    >
      <div className="mt-0.5">{getStatusIcon()}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-sm capitalize" style={{ color: '#f0f6fc' }}>
            {item.agent} Agent
          </span>
          <span className="text-xs font-mono" style={{ color: '#8b949e' }}>
            {item.timestamp}
          </span>
        </div>
        <p className="text-xs mt-1 leading-relaxed" style={{ color: '#8b949e' }}>
          {item.message}
        </p>
        {item.data && Object.keys(item.data).length > 0 && (
          <div
            className="mt-2 p-2 rounded text-xs font-mono overflow-x-auto"
            style={{ background: '#0d1117', color: '#7ee787' }}
          >
            <pre>{JSON.stringify(item.data, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
};
