import React from 'react';
import { ShieldAlert, Check, X } from 'lucide-react';
import { Badge } from './Badge';

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  approval: {
    id: number;
    action_type: string;
    description: string;
    payload: Record<string, unknown>;
    risk_level: number;
  } | null;
  onApprove: (id: number) => Promise<void>;
  onReject: (id: number) => Promise<void>;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({
  isOpen,
  onClose,
  approval,
  onApprove,
  onReject,
}) => {
  if (!isOpen || !approval) return null;

  const getRiskBadge = (level: number) => {
    switch (level) {
      case 3:
        return <Badge variant="danger">Level 3 • High Risk</Badge>;
      case 2:
        return <Badge variant="warning">Level 2 • User Confirmation</Badge>;
      default:
        return <Badge variant="default">Level 1 • Standard</Badge>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div
        className="w-full max-w-lg rounded-2xl p-6 shadow-2xl border transition-all animate-fadeIn"
        style={{ background: '#0d1117', borderColor: '#30363d' }}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#30363d]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-base" style={{ color: '#f0f6fc' }}>
                Human Authorization Required
              </h3>
              <p className="text-xs" style={{ color: '#8b949e' }}>
                Action requires explicit verification
              </p>
            </div>
          </div>
          {getRiskBadge(approval.risk_level)}
        </div>

        <div className="py-4 space-y-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Action Type
            </span>
            <p className="text-sm font-medium text-slate-200 mt-0.5">
              {approval.action_type}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Details
            </span>
            <p className="text-sm text-slate-300 mt-0.5 leading-relaxed">
              {approval.description}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Action Payload
            </span>
            <div
              className="mt-1 p-3 rounded-xl text-xs font-mono overflow-x-auto max-h-40"
              style={{ background: '#161b22', border: '1px solid #30363d', color: '#7ee787' }}
            >
              <pre>{JSON.stringify(approval.payload, null, 2)}</pre>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#30363d]">
          <button
            onClick={async () => {
              await onReject(approval.id);
              onClose();
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-rose-500/10 text-rose-400 border border-rose-500/20"
          >
            <X size={16} />
            Reject
          </button>

          <button
            onClick={async () => {
              await onApprove(approval.id);
              onClose();
            }}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold transition-all text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-lg shadow-purple-500/20"
          >
            <Check size={16} />
            Authorize & Execute
          </button>
        </div>
      </div>
    </div>
  );
};
