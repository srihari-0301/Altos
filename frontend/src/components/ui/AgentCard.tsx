import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from './Badge';

interface AgentCardProps {
  name: string;
  role: string;
  description: string;
  status: 'idle' | 'active' | 'completed' | 'error';
  icon: LucideIcon;
  capabilities: string[];
  lastTask?: string;
}

export const AgentCard: React.FC<AgentCardProps> = ({
  name,
  role,
  description,
  status,
  icon: Icon,
  capabilities,
  lastTask,
}) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'active':
        return <Badge variant="blue">Active</Badge>;
      case 'completed':
        return <Badge variant="success">Completed</Badge>;
      case 'error':
        return <Badge variant="danger">Error</Badge>;
      default:
        return <Badge variant="default">Idle</Badge>;
    }
  };

  return (
    <div
      className="p-5 rounded-2xl flex flex-col justify-between transition-all duration-200 hover:border-purple-500/40"
      style={{
        background: '#0d1117',
        border: '1px solid #30363d',
      }}
    >
      <div>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(59, 130, 246, 0.2))' }}
            >
              <Icon size={20} className="text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-base" style={{ color: '#f0f6fc' }}>
                {name} Agent
              </h3>
              <p className="text-xs" style={{ color: '#8b949e' }}>{role}</p>
            </div>
          </div>
          {getStatusBadge()}
        </div>

        <p className="text-xs leading-relaxed mb-4" style={{ color: '#8b949e' }}>
          {description}
        </p>

        <div className="mb-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#8b949e' }}>
            Capabilities
          </div>
          <div className="flex flex-wrap gap-1.5">
            {capabilities.map((cap, i) => (
              <span
                key={i}
                className="text-[11px] px-2 py-0.5 rounded-md"
                style={{ background: '#161b22', color: '#c9d1d9', border: '1px solid #30363d' }}
              >
                {cap}
              </span>
            ))}
          </div>
        </div>
      </div>

      {lastTask && (
        <div
          className="p-2.5 rounded-xl text-xs"
          style={{ background: '#161b22', border: '1px solid #30363d' }}
        >
          <span className="font-medium text-slate-400">Last Task: </span>
          <span className="text-slate-200">{lastTask}</span>
        </div>
      )}
    </div>
  );
};
