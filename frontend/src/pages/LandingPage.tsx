import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap, Bot, ShieldCheck, Mail, Calendar, DollarSign,
  CheckSquare, ArrowRight, Sparkles, RotateCcw, FileText,
  Clock, Cpu, GitBranch, Lock, Play, CheckCircle2
} from 'lucide-react';

const WORKFLOW_DEMOS = [
  {
    id: 'tomorrow',
    label: 'Prepare My Day',
    command: 'ALTOS, organize my day, check important emails, identify upcoming bills and prepare replies.',
    steps: [
      { agent: 'Executive', icon: Bot, color: 'text-violet-400', msg: 'Analyzed intent & decomposed request into 5 parallel subtasks.' },
      { agent: 'Email', icon: Mail, color: 'text-blue-400', msg: 'Triaged 15 unread emails; flagged 4 urgent & drafted contextual replies.' },
      { agent: 'Calendar', icon: Calendar, color: 'text-indigo-400', msg: 'Reviewed tomorrow’s schedule; detected 10:30 AM overlap & suggested 1:00 PM slot.' },
      { agent: 'Finance', icon: DollarSign, color: 'text-amber-400', msg: 'Flagged Electricity Bill (₹1,425.00) due tomorrow; queued payment authorization.' },
      { agent: 'Productivity', icon: CheckSquare, color: 'text-emerald-400', msg: 'Prioritized 3 pending tasks & surfaced 2 overdue items for immediate focus.' },
    ],
    approval: 'Send drafted reply to ceo@techcorp.com & authorize ₹1,425.00 bill reminder',
  },
  {
    id: 'refunds',
    label: 'Track Refunds & Docs',
    command: 'ALTOS, check my pending refunds, draft follow-ups and inspect uploaded claim forms.',
    steps: [
      { agent: 'Executive', icon: Bot, color: 'text-violet-400', msg: 'Routed request to Refund, Document, and Email agents.' },
      { agent: 'Refund', icon: RotateCcw, color: 'text-rose-400', msg: 'Located 2 pending refunds (₹22,419.00 total) & generated polite follow-up drafts.' },
      { agent: 'Document', icon: FileText, color: 'text-cyan-400', msg: 'Extracted fields from health_reimbursement_form.txt; flagged 2 missing fields.' },
      { agent: 'Approvals', icon: ShieldCheck, color: 'text-amber-400', msg: 'Queued form submission & follow-up email for your one-click authorization.' },
    ],
    approval: 'Approve form submission for Health Insurance Reimbursement Claim',
  },
];

const AGENTS = [
  {
    name: 'Executive Agent',
    icon: Bot,
    role: 'Intent & Orchestration',
    desc: 'Understands natural-language commands, builds execution plans, coordinates specialists, and compiles briefings.',
    accent: 'from-violet-500/20 to-blue-500/20 border-violet-500/30 text-violet-300',
  },
  {
    name: 'Email Agent',
    icon: Mail,
    role: 'Triage & Reply Drafting',
    desc: 'Categorizes inbox threads, surfaces urgent messages, extracts deadlines, and prepares reply drafts.',
    accent: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-300',
  },
  {
    name: 'Calendar Agent',
    icon: Calendar,
    role: 'Conflict Detection',
    desc: 'Detects overlapping events, recommends open time slots, and structures clean daily schedules.',
    accent: 'from-indigo-500/20 to-violet-500/20 border-indigo-500/30 text-indigo-300',
  },
  {
    name: 'Finance Agent',
    icon: DollarSign,
    role: 'Bills & Spend Intel',
    desc: 'Tracks utility bills, due dates, and categorized expenses—never transferring money without approval.',
    accent: 'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-300',
  },
  {
    name: 'Refund Agent',
    icon: RotateCcw,
    role: 'Disputes & Recovery',
    desc: 'Monitors pending and completed refunds, tracks deadlines, and drafts vendor follow-up messages.',
    accent: 'from-rose-500/20 to-pink-500/20 border-rose-500/30 text-rose-300',
  },
  {
    name: 'Appointment Agent',
    icon: Clock,
    role: 'Bookings & Reminders',
    desc: 'Coordinates upcoming medical, dental, and personal appointments with confirmation tracking.',
    accent: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-300',
  },
  {
    name: 'Document Agent',
    icon: FileText,
    role: 'Extraction & Autofill',
    desc: 'Parses uploaded documents, detects missing form fields, and suggests verified values for review.',
    accent: 'from-cyan-500/20 to-sky-500/20 border-cyan-500/30 text-cyan-300',
  },
  {
    name: 'Productivity Agent',
    icon: CheckSquare,
    role: 'Priorities & Daily Plans',
    desc: 'Ranks tasks by urgency, flags overdue work, and tracks daily completion momentum.',
    accent: 'from-purple-500/20 to-fuchsia-500/20 border-purple-500/30 text-purple-300',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedDemo, setSelectedDemo] = useState(0);
  const [activeStepCount, setActiveStepCount] = useState(WORKFLOW_DEMOS[0].steps.length);

  const currentDemo = WORKFLOW_DEMOS[selectedDemo];

  const handleRunInteractiveDemo = (idx: number) => {
    setSelectedDemo(idx);
    setActiveStepCount(1);
    const total = WORKFLOW_DEMOS[idx].steps.length;
    for (let i = 2; i <= total; i++) {
      setTimeout(() => setActiveStepCount(i), (i - 1) * 320);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080f] text-slate-100 bg-grid-pattern relative overflow-x-hidden selection:bg-violet-600 selection:text-white">
      {/* Ambient Radial Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[140px]" />
      </div>

      {/* Navigation Bar */}
      <header className="sticky top-0 z-50 bg-[#06080f]/80 backdrop-blur-xl border-b border-slate-800/80">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/30">
              <Zap size={18} className="text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white">ALTOS</span>
              <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/25 uppercase tracking-widest font-semibold">
                Chief of Staff
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400">
            <a href="#orchestration" className="hover:text-white transition-colors">ALTOS CORE</a>
            <a href="#workflow-demo" className="hover:text-white transition-colors">Live Workflow</a>
            <a href="#agents" className="hover:text-white transition-colors">AI Agents</a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/register')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-lg shadow-violet-600/25 transition-all hover:scale-[1.02]"
            >
              <span>Get Started</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles size={14} />
            <span>Personal staff for everyone.</span>
          </div>

          {/* Centered Brand Wordmark */}
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-violet-600 to-blue-600 shadow-2xl shadow-violet-600/40 ring-1 ring-white/15">
              <Zap size={28} className="text-white" />
            </div>
            <span className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight gradient-text">
              ALTOS
            </span>
          </div>

          <p className="text-sm sm:text-base font-semibold uppercase tracking-[0.22em] text-blue-400 mb-4">
            AI Personal Chief of Staff
          </p>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6 text-white">
            One AI. Multiple Experts. <br />
            <span className="text-slate-200">
              Your Entire Life Managed.
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Wealthy executives rely on dedicated chiefs of staff, analysts, and coordinators.
            ALTOS brings that same orchestrated intelligence to everyone—connecting emails,
            calendars, bills, refunds, documents, and daily priorities under one command center.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 hover:opacity-95 shadow-xl shadow-violet-600/30 transition-all hover:scale-[1.02] flex items-center justify-center gap-2.5"
            >
              <Zap size={18} />
              <span>Get Started Free</span>
              <ArrowRight size={17} />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl text-base font-semibold text-slate-200 hover:text-white bg-[#0f1524] border border-slate-700/80 hover:border-slate-500 transition-all flex items-center justify-center gap-2"
            >
              <span>Sign In</span>
              <span className="text-xs px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-300 border border-violet-500/25">
                Demo Ready
              </span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* ALTOS CORE Orchestration Section */}
      <section id="orchestration" className="relative py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-violet-400">
            Central Intelligence Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
            How ALTOS CORE Orchestrates Your Life
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3 max-w-2xl mx-auto">
            Every natural-language command flows through a deterministic, auditable 4-stage pipeline with built-in human approval gates.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              title: 'Intent Analysis',
              icon: Cpu,
              desc: 'Parses natural-language requests into structured goals, priorities, and required domains.',
            },
            {
              step: '02',
              title: 'Task Decomposition',
              icon: GitBranch,
              desc: 'Executive Agent builds a multi-step execution plan and assigns subtasks to specialists.',
            },
            {
              step: '03',
              title: 'Multi-Agent Execution',
              icon: Zap,
              desc: 'Email, Calendar, Finance, Refund, Document, and Productivity agents execute against your data.',
            },
            {
              step: '04',
              title: 'Human Approval Gate',
              icon: Lock,
              desc: 'Sensitive actions—sending emails, submitting forms, or payment authorization—require your sign-off.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="glass rounded-2xl p-6 hover:border-violet-500/40 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300">
                  <item.icon size={19} />
                </div>
                <span className="font-mono text-xs text-slate-500">{item.step}</span>
              </div>
              <h3 className="font-semibold text-lg text-white mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Multi-Agent Workflow Demo */}
      <section id="workflow-demo" className="relative py-16 px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-b from-[#11182b] to-[#0b1020] border border-slate-800 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="text-xs uppercase tracking-widest text-blue-400 font-bold mb-1">
                Interactive Workflow Preview
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                One Command. Live Multi-Agent Execution.
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {WORKFLOW_DEMOS.map((demo, idx) => (
                <button
                  key={demo.id}
                  onClick={() => handleRunInteractiveDemo(idx)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    selectedDemo === idx
                      ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25'
                      : 'bg-slate-900 text-slate-300 border border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <Play size={12} />
                  {demo.label}
                </button>
              ))}
            </div>
          </div>

          {/* Command Bar Preview */}
          <div className="p-4 rounded-2xl bg-[#06080f] border border-slate-800 mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Sparkles size={16} className="text-violet-400 shrink-0" />
              <span className="font-mono text-xs sm:text-sm text-slate-200 truncate">
                "{currentDemo.command}"
              </span>
            </div>
            <button
              onClick={() => handleRunInteractiveDemo(selectedDemo)}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 text-xs font-semibold hover:bg-blue-600/30 transition-colors"
            >
              Replay
            </button>
          </div>

          {/* Step-by-step Agent Timeline */}
          <div className="space-y-3">
            {currentDemo.steps.slice(0, activeStepCount).map((s, idx) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={`${currentDemo.id}-${idx}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-[#06080f]/80 border border-slate-800/90"
                >
                  <div className={`mt-0.5 ${s.color}`}>
                    <Icon size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                        {s.agent} Agent
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                        <CheckCircle2 size={12} /> Done
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5">{s.msg}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Approval Gate Callout */}
          <div className="mt-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-amber-200">
              <ShieldCheck size={17} className="text-amber-400 shrink-0" />
              <span><strong>Approval Gate:</strong> {currentDemo.approval}</span>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="shrink-0 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition-colors"
            >
              Try in Live App
            </button>
          </div>
        </div>
      </section>

      {/* Specialized Agent Feature Cards */}
      <section id="agents" className="relative py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Modular Multi-Agent Team
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
            8 Specialized AI Agents
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2">
            Every agent has a defined responsibility, structured output, and full audit logging.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AGENTS.map((agent) => {
            const Icon = agent.icon;
            return (
              <div
                key={agent.name}
                className="glass rounded-2xl p-5 hover:border-slate-600/80 transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${agent.accent} border flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                  <Icon size={20} />
                </div>
                <h3 className="font-semibold text-base text-white">{agent.name}</h3>
                <p className="text-xs font-medium text-violet-300 mt-0.5 mb-2">{agent.role}</p>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{agent.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 px-4 sm:px-6 text-center text-xs text-slate-500">
        <p>ALTOS — AI Personal Chief of Staff • Personal staff for everyone.</p>
      </footer>
    </div>
  );
};
