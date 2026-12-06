import React, { useState } from 'react';
import { Settings, Shield, Database, Key, CheckCircle2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';

export const SettingsPage: React.FC = () => {
  const [memoryItems, setMemoryItems] = useState([
    { id: 1, key: 'Schedule Preferences', value: 'No meetings before 9:00 AM; protect afternoon focus blocks.' },
    { id: 2, key: 'Communication Tone', value: 'Concise, academic, polite, and direct in email drafts.' },
    { id: 3, key: 'Payment Threshold', value: 'Transactions above ₹2,000.00 require Level 3 explicit authorization.' },
    { id: 4, key: 'Priority Focus', value: 'Prioritize CS thesis and lab assignments over non-academic events.' },
  ]);

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
          <Settings className="text-purple-400" />
          Settings, Trust & AI Governance
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure multi-agent permissions, integration adapters, and human-in-the-loop authorization levels
        </p>
      </div>

      {/* Connected Integrations & Demo Mode */}
      <div
        className="p-6 rounded-2xl border space-y-4"
        style={{ background: '#0d1117', borderColor: '#30363d' }}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#30363d]">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Key size={18} className="text-purple-400" />
              Connected Service Adapters
            </h2>
            <p className="text-xs text-slate-400">
              Adapters allow ALTOS to read calendars, triage emails, and parse financial notices.
            </p>
          </div>
          <Badge variant="purple">Hackathon Demo Mode Enabled</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {[
            { name: 'Google Calendar API', status: 'Simulated Demo Adapter', live: true },
            { name: 'Gmail API Integration', status: 'Simulated Demo Adapter', live: true },
            { name: 'Utility Payment Webhook', status: 'Protected Simulation', live: true },
          ].map((int, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-[#161b22] border border-[#30363d] flex flex-col justify-between"
            >
              <div>
                <div className="text-sm font-semibold text-slate-200">{int.name}</div>
                <div className="text-xs text-slate-500 mt-1">{int.status}</div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span className="text-[11px] text-emerald-400 font-medium">Ready for execution</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Tier Smart Approval System */}
      <div
        className="p-6 rounded-2xl border space-y-4"
        style={{ background: '#0d1117', borderColor: '#30363d' }}
      >
        <div className="pb-3 border-b border-[#30363d]">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Shield size={18} className="text-blue-400" />
            3-Tier Smart Approval System
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            ALTOS strictly separates internal read operations from sensitive real-world actions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#161b22] border border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400">Level 1</span>
              <Badge variant="default">Automatic</Badge>
            </div>
            <h3 className="text-sm font-semibold text-slate-200">Safe Internal Operations</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Categorizing tasks, parsing inbox threads, calculating schedule buffers, and synthesizing reports.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-purple-300">Level 2</span>
              <Badge variant="warning">Confirmation</Badge>
            </div>
            <h3 className="text-sm font-semibold text-purple-200">User Confirmation Required</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Transmitting email replies, modifying appointments, submitting forms, or booking reservations.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-rose-300">Level 3</span>
              <Badge variant="danger">High Risk</Badge>
            </div>
            <h3 className="text-sm font-semibold text-rose-200">High-Risk Authorization</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Financial utility bill payments, refund dispute filings, password or account credential changes.
            </p>
          </div>
        </div>
      </div>

      {/* AI Memory Management */}
      <div
        className="p-6 rounded-2xl border space-y-4"
        style={{ background: '#0d1117', borderColor: '#30363d' }}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#30363d]">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Database size={18} className="text-emerald-400" />
              Stored AI Memory & Non-Sensitive Context
            </h2>
            <p className="text-xs text-slate-400">
              User-approved preferences that help ALTOS make calibrated decisions for you.
            </p>
          </div>
          <button
            onClick={() => setMemoryItems([])}
            className="text-xs text-rose-400 hover:underline"
          >
            Clear All Memory
          </button>
        </div>

        <div className="space-y-2.5">
          {memoryItems.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-[#161b22] border border-[#30363d] flex items-center justify-between"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300">{item.key}: </span>
                <span className="text-xs text-slate-300">{item.value}</span>
              </div>
              <button
                onClick={() => setMemoryItems(memoryItems.filter((m) => m.id !== item.id))}
                className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
