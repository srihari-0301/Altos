import { create } from 'zustand';

export interface TimelineItem {
  id: string;
  agent: string;
  message: string;
  status: 'running' | 'done' | 'failed' | 'pending';
  timestamp: string;
  data?: Record<string, unknown>;
}

export interface AgentStatus {
  name: string;
  status: 'idle' | 'active' | 'completed' | 'error';
  lastTask?: string;
  lastRun?: string;
}

export interface ApprovalItem {
  id: number;
  action_type: string;
  description: string;
  payload: Record<string, unknown>;
  risk_level: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface AltosState {
  executionTimeline: TimelineItem[];
  activeCommand: string | null;
  isExecuting: boolean;
  agentStatuses: AgentStatus[];
  approvals: ApprovalItem[];
  commandResult: Record<string, unknown> | null;

  addTimelineItem: (item: TimelineItem) => void;
  updateTimelineItem: (id: string, updates: Partial<TimelineItem>) => void;
  clearTimeline: () => void;
  setActiveCommand: (cmd: string | null) => void;
  setIsExecuting: (v: boolean) => void;
  setAgentStatuses: (statuses: AgentStatus[]) => void;
  updateAgentStatus: (name: string, status: Partial<AgentStatus>) => void;
  setApprovals: (approvals: ApprovalItem[]) => void;
  addApproval: (approval: ApprovalItem) => void;
  updateApprovalStatus: (id: number, status: 'approved' | 'rejected') => void;
  setCommandResult: (result: Record<string, unknown> | null) => void;
}

const DEFAULT_AGENTS: AgentStatus[] = [
  { name: 'Executive', status: 'idle' },
  { name: 'Email', status: 'idle' },
  { name: 'Calendar', status: 'idle' },
  { name: 'Financial', status: 'idle' },
  { name: 'Refund', status: 'idle' },
  { name: 'Appointment', status: 'idle' },
  { name: 'Productivity', status: 'idle' },
  { name: 'Research', status: 'idle' },
];

export const useAltosStore = create<AltosState>((set) => ({
  executionTimeline: [],
  activeCommand: null,
  isExecuting: false,
  agentStatuses: DEFAULT_AGENTS,
  approvals: [],
  commandResult: null,

  addTimelineItem: (item) =>
    set((s) => ({ executionTimeline: [...s.executionTimeline, item] })),

  updateTimelineItem: (id, updates) =>
    set((s) => ({
      executionTimeline: s.executionTimeline.map((it) =>
        it.id === id ? { ...it, ...updates } : it
      ),
    })),

  clearTimeline: () => set({ executionTimeline: [], commandResult: null }),

  setActiveCommand: (cmd) => set({ activeCommand: cmd }),

  setIsExecuting: (v) => set({ isExecuting: v }),

  setAgentStatuses: (statuses) => set({ agentStatuses: statuses }),

  updateAgentStatus: (name, status) =>
    set((s) => ({
      agentStatuses: s.agentStatuses.map((a) =>
        a.name === name ? { ...a, ...status } : a
      ),
    })),

  setApprovals: (approvals) => set({ approvals }),

  addApproval: (approval) =>
    set((s) => ({ approvals: [...s.approvals, approval] })),

  updateApprovalStatus: (id, status) =>
    set((s) => ({
      approvals: s.approvals.map((a) => (a.id === id ? { ...a, status } : a)),
    })),

  setCommandResult: (result) => set({ commandResult: result }),
}));
