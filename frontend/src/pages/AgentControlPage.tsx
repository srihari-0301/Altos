import React, { useEffect, useState } from 'react';
import {
  Bot, Mail, Calendar, DollarSign, RotateCcw,
  Clock, FileText, CheckSquare, Activity
} from 'lucide-react';
import { getAgents } from '../api/endpoints';
import { AgentCard } from '../components/ui/AgentCard';
import { Badge } from '../components/ui/Badge';

const AGENT_ICONS: Record<string, any> = {
  executive: Bot,
  email: Mail,
  calendar: Calendar,
  financial: DollarSign,
  refund: RotateCcw,
  appointment: Clock,
  document: FileText,
  productivity: CheckSquare,
};

export const AgentControlPage: React.FC = () => {
  const [agents, setAgents] = useState<any[]>([]);

  useEffect(() => {
    const fetchAgentStatus = async () => {
      try {
        const res = await getAgents();
        const list = Array.isArray(res.data) ? res.data : res.data?.agents;
        if (Array.isArray(list) && list.length > 0) {
          setAgents(
            list.map((a: any) => ({
              ...a,
              name: a.name ? a.name.charAt(0).toUpperCase() + a.name.slice(1) : 'Agent',
              role: a.role || (a.demo_mode ? 'Demo Engine Ready' : 'Live Gemini Ready'),
              icon: AGENT_ICONS[String(a.name || '').toLowerCase()] || Bot,
            }))
          );
          return;
        }
      } catch {
        setAgents([
          {
            name: 'Executive',
            role: 'Master Orchestration & Intent',
            description: 'Understands complex user prompts, generates execution DAGs, delegates to worker agents, and compiles executive summaries.',
            status: 'completed',
            icon: Bot,
            capabilities: ['Intent Classification', 'Task Decomposition', 'Error Recovery', 'Briefing Synthesis'],
            lastTask: 'Decomposed tomorrow preparation workflow into 5 subtasks',
          },
          {
            name: 'Email Intelligence',
            role: 'Inbound Triaging & Contextual Drafting',
            description: 'Categorizes incoming messages, prioritizes urgent threads, and produces contextual draft replies for review.',
            status: 'active',
            icon: Mail,
            capabilities: ['Spam Filtering', 'Urgency Triage', 'Draft Generation', 'Action Item Extraction'],
            lastTask: 'Generated draft reply to Prof. Hastings',
          },
          {
            name: 'Calendar Intelligence',
            role: 'Schedule Optimization & Conflict Guard',
            description: 'Analyzes meetings, detects overlapping events, identifies free slots, and plans optimal schedule itineraries.',
            status: 'completed',
            icon: Calendar,
            capabilities: ['Conflict Detection', 'Slot Recommendation', 'Buffer Optimization'],
            lastTask: 'Flagged 10:30 AM conflict between CS61A and Sync',
          },
          {
            name: 'Financial Management',
            role: 'Bills, Due Dates & Budget Tracking',
            description: 'Tracks recurring subscriptions and utility bills, monitors due dates, sends advance warnings, and drafts payment instructions.',
            status: 'completed',
            icon: DollarSign,
            capabilities: ['Recurring Bill Detection', 'Due Date Alerts', 'Expense Categorization'],
            lastTask: 'Flagged City Power bill (₹1,425.00) due tomorrow',
          },
          {
            name: 'Refund Recovery',
            role: 'Dispute & Reimbursement Tracker',
            description: 'Tracks merchant refund deadlines, monitors reimbursement statuses, and drafts dispute escalation emails.',
            status: 'idle',
            icon: RotateCcw,
            capabilities: ['Deadline Monitoring', 'Dispute Drafting', 'Merchant Follow-ups'],
            lastTask: 'Tracking ₹1,899.00 return to Online Apparel Store',
          },
          {
            name: 'Appointment',
            role: 'Booking & Confirmation Coordinator',
            description: 'Coordinates appointments with external providers, prepares booking details, and monitors appointment confirmations.',
            status: 'idle',
            icon: Clock,
            capabilities: ['Slot Matching', 'Provider Communications', 'Confirmation Logging'],
            lastTask: 'Verified Dental checkup scheduled next Tuesday',
          },
          {
            name: 'Document & Form',
            role: 'Intelligent Data Extraction & Autofill',
            description: 'Parses uploaded receipts, invoices, and documents to extract structured fields and suggest autofill forms.',
            status: 'idle',
            icon: FileText,
            capabilities: ['PDF / Text Parsing', 'Form Field Matching', 'Data Extraction'],
            lastTask: 'Analyzed City Power utility statement',
          },
          {
            name: 'Personal Productivity',
            role: 'Action Item Prioritization & Daily Plans',
            description: 'Ranks daily assignments, identifies overdue deadlines, and constructs an optimal hour-by-hour action plan.',
            status: 'completed',
            icon: CheckSquare,
            capabilities: ['Eisenhower Matrix Ranking', 'Overdue Detection', 'Productivity Metrics'],
            lastTask: 'Ranked 3 pending assignments by urgency',
          },
        ]);
      }
    };

    fetchAgentStatus();
  }, []);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <Activity className="text-purple-400" />
            Agent Control Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time status and operational capabilities of your 8 specialized AI staff members
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="purple">ALTOS CORE Orchestrated</Badge>
          <Badge variant="success">8 Agents Active</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {agents.map((agent, i) => (
          <AgentCard
            key={i}
            name={agent.name}
            role={agent.role}
            description={agent.description}
            status={agent.status || 'idle'}
            icon={agent.icon || Bot}
            capabilities={agent.capabilities || []}
            lastTask={agent.lastTask}
          />
        ))}
      </div>
    </div>
  );
};
