import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail, Calendar, DollarSign, CheckSquare, ShieldAlert,
  Activity, ArrowUpRight, Sparkles, Clock
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { useAuthStore } from '../store/authStore';
import { useAltosStore } from '../store/altosStore';
import {
  getDashboardBriefing,
  getApprovals,
  getActivityLogs,
  getFinancialSummary,
  approveAction,
  rejectAction,
} from '../api/endpoints';
import { StatCard } from '../components/ui/StatCard';
import { ExecutiveBriefing } from '../components/ui/ExecutiveBriefing';
import { CommandInput } from '../components/ui/CommandInput';
import { ApprovalModal } from '../components/ui/ApprovalModal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Badge } from '../components/ui/Badge';

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { approvals, setApprovals, isExecuting } = useAltosStore();
  const navigate = useNavigate();

  interface BriefingData {
    greeting?: string;
    urgent_emails?: number;
    todays_events?: Array<{ title: string; time?: string; has_conflict?: boolean }>;
    bills_due_soon?: Array<{ name: string; amount: number; due_date: string }>;
    pending_tasks?: Array<{ title: string; priority: string }>;
    pending_approvals?: number;
    proactive_recommendations?: string[];
  }

  const [briefing, setBriefing] = useState<BriefingData | null>(null);
  const [financialSummary, setFinancialSummary] = useState<any>(null);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeApproval, setActiveApproval] = useState<any | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [briefingRes, approvalsRes, activityRes, finRes] = await Promise.all([
          getDashboardBriefing().catch(() => ({ data: null })),
          getApprovals().catch(() => ({ data: [] })),
          getActivityLogs().catch(() => ({ data: [] })),
          getFinancialSummary().catch(() => ({ data: null })),
        ]);

        if (briefingRes.data) {
          const d = briefingRes.data;
          setBriefing({
            ...d,
            pending_approvals: Array.isArray(d.pending_approvals)
              ? d.pending_approvals.length
              : d.pending_approvals,
          });
        }
        if (Array.isArray(approvalsRes.data)) setApprovals(approvalsRes.data);
        if (Array.isArray(activityRes.data)) setActivityLogs(activityRes.data.slice(0, 6));
        if (finRes.data) setFinancialSummary(finRes.data);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, setApprovals]);

  const handleCommandSubmit = async (command: string) => {
    navigate('/command', { state: { initialCommand: command } });
  };

  const handleApprove = async (id: number) => {
    try {
      await approveAction(id);
      setApprovals(approvals.filter((a) => a.id !== id));
      setActiveApproval(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReject = async (id: number) => {
    try {
      await rejectAction(id);
      setApprovals(approvals.filter((a) => a.id !== id));
      setActiveApproval(null);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Consulting your AI Staff..." />;
  }

  const pendingApprovalsList = approvals.filter((a) => a.status === 'pending');
  const nextBill = briefing?.bills_due_soon?.[0];
  const chartData = [
    { name: 'Urgent Emails', count: briefing?.urgent_emails ?? 0 },
    { name: 'Events', count: briefing?.todays_events?.length ?? 0 },
    { name: 'Bills Due', count: briefing?.bills_due_soon?.length ?? 0 },
    { name: 'Pending Tasks', count: briefing?.pending_tasks?.length ?? 0 },
    { name: 'Approvals', count: pendingApprovalsList.length },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* Top Banner & Quick Command */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-400 mb-1">
              <Sparkles size={13} />
              ALTOS Executive Overview
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-50 tracking-tight">
              Life Command Center
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Your 8 specialized agents are online. Issue a command to orchestrate your day.
            </p>
          </div>
          <button
            onClick={() => navigate('/command')}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/30 transition-colors"
          >
            <span>Open Command Center</span>
            <ArrowUpRight size={14} />
          </button>
        </div>

        <CommandInput onSubmit={handleCommandSubmit} isLoading={isExecuting} />
      </div>

      {/* Pending Approvals Callout */}
      {pendingApprovalsList.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div>
              <div className="text-sm font-semibold text-amber-200">
                {pendingApprovalsList.length} Action(s) Awaiting Your Authorization
              </div>
              <p className="text-xs text-amber-300/80">
                ALTOS never executes sensitive financial or external operations without explicit approval.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveApproval(pendingApprovalsList[0])}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition-colors shrink-0"
          >
            Review & Authorize
          </button>
        </div>
      )}

      {/* Daily Executive Briefing */}
      <ExecutiveBriefing data={briefing} />

      {/* 4 Core Pillars Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div onClick={() => navigate('/inbox')} className="cursor-pointer transition-transform hover:-translate-y-0.5">
          <StatCard
            title="Email Intelligence"
            value={`${briefing?.urgent_emails ?? 0} Urgent`}
            subtext="AI triage & reply drafts ready"
            icon={Mail}
            color="purple"
          />
        </div>

        <div onClick={() => navigate('/calendar')} className="cursor-pointer transition-transform hover:-translate-y-0.5">
          <StatCard
            title="Schedule Intel"
            value={`${briefing?.todays_events?.length ?? 0} Events`}
            subtext={
              briefing?.todays_events?.some((e) => e.has_conflict)
                ? 'Conflict detected in schedule'
                : 'No conflicts detected'
            }
            icon={Calendar}
            color="blue"
          />
        </div>

        <div onClick={() => navigate('/financial')} className="cursor-pointer transition-transform hover:-translate-y-0.5">
          <StatCard
            title="Financial Center"
            value={
              nextBill
                ? `₹${nextBill.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Due`
                : `₹${(financialSummary?.total_unpaid_bills ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Unpaid`
            }
            subtext={nextBill ? `${nextBill.name} (${nextBill.due_date})` : 'All upcoming bills tracked'}
            icon={DollarSign}
            color="amber"
          />
        </div>

        <div onClick={() => navigate('/productivity')} className="cursor-pointer transition-transform hover:-translate-y-0.5">
          <StatCard
            title="Productivity"
            value={`${briefing?.pending_tasks?.length ?? 0} Pending`}
            subtext="Prioritized by deadline & impact"
            icon={CheckSquare}
            color="green"
          />
        </div>
      </div>

      {/* Analytics Chart + Recent AI Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 glass rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-100">Operational Workload Snapshot</h2>
              <p className="text-xs text-slate-400">Live items tracked across ALTOS domains</p>
            </div>
            <Badge variant="purple">Live Telemetry</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1020',
                    borderColor: 'rgba(139, 92, 246, 0.35)',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#7c3aed" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 glass rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Activity size={16} className="text-blue-400" />
              Recent AI Activity
            </h2>
            <button
              onClick={() => navigate('/activity')}
              className="text-xs text-violet-300 hover:text-violet-200 font-medium"
            >
              View all
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {activityLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No recent activity logged yet. Try running a command above.
              </p>
            ) : (
              activityLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#06080f]/80 border border-slate-800/80 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="blue">{log.event_type}</Badge>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock size={10} />
                      {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-2">{log.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Human in the loop modal */}
      <ApprovalModal
        isOpen={!!activeApproval}
        onClose={() => setActiveApproval(null)}
        approval={activeApproval}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </motion.div>
  );
};
