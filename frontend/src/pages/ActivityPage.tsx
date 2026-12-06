import React, { useCallback, useEffect, useState } from 'react';
import { History, Terminal, ShieldCheck } from 'lucide-react';
import { getActivityLogs, getCommandHistory } from '../api/endpoints';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const ActivityPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [commands, setCommands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [actRes, cmdRes] = await Promise.all([getActivityLogs(), getCommandHistory()]);
      if (Array.isArray(actRes.data)) setLogs(actRes.data);
      if (Array.isArray(cmdRes.data)) setCommands(cmdRes.data);
    } catch (err) {
      console.error('Failed to load activity history', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
          <History className="text-purple-400" />
          Activity & Audit History
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Complete audit trail of AI commands, agent executions, and approval decisions
        </p>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl space-y-4" style={{ background: '#161b22', border: '1px solid #30363d' }}>
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <Terminal size={16} className="text-blue-400" />
              Command Executions ({commands.length})
            </h2>
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {commands.length === 0 ? (
                <p className="text-sm text-slate-500">No commands executed yet.</p>
              ) : (
                commands.map((cmd) => (
                  <div key={cmd.id} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-100 truncate">{cmd.command}</span>
                      <Badge variant={cmd.status === 'completed' ? 'success' : 'warning'}>
                        {cmd.status}
                      </Badge>
                    </div>
                    {cmd.result?.summary && (
                      <p className="text-xs text-slate-400 line-clamp-2">{cmd.result.summary}</p>
                    )}
                    <p className="text-[11px] text-slate-500">
                      {new Date(cmd.started_at).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-5 rounded-xl space-y-4" style={{ background: '#161b22', border: '1px solid #30363d' }}>
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <ShieldCheck size={16} className="text-purple-400" />
              Audit & Approval Log ({logs.length})
            </h2>
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <p className="text-sm text-slate-500">No audit events recorded yet.</p>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <Badge variant="blue">{log.event_type}</Badge>
                      <span className="text-[11px] text-slate-500">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{log.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
