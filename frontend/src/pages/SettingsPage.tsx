import React, { useEffect, useState } from 'react';
import { Settings, Shield, Database, Key, CheckCircle2, Plus } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { getPreferences, updatePreferences, getIntegrations, toggleIntegration } from '../api/endpoints';

interface IntegrationItem {
  id: number;
  provider: string;
  status: string;
  account_email: string;
}

const PROVIDER_LABELS: Record<string, string> = {
  gmail: 'Gmail API Integration',
  google_calendar: 'Google Calendar API',
  google_drive: 'Google Drive & Docs Adapter',
};

export const SettingsPage: React.FC = () => {
  const [memoryMap, setMemoryMap] = useState<Record<string, string>>({
    'Schedule Preferences': 'No meetings before 9:00 AM; protect afternoon focus blocks.',
    'Communication Tone': 'Concise, academic, polite, and direct in email drafts.',
    'Payment Threshold': 'Transactions above ₹2,000.00 require Level 3 explicit authorization.',
    'Priority Focus': 'Prioritize CS thesis and lab assignments over non-academic events.',
  });
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [aiProvider, setAiProvider] = useState('ALTOS Deterministic Demo Engine');
  const [demoMode, setDemoMode] = useState(true);
  const [newKey, setNewKey] = useState('');
  const [newVal, setNewVal] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [prefRes, intRes] = await Promise.all([
          getPreferences().catch(() => ({ data: null })),
          getIntegrations().catch(() => ({ data: [] })),
        ]);
        if (prefRes.data?.ai_memory && Object.keys(prefRes.data.ai_memory).length > 0) {
          setMemoryMap(prefRes.data.ai_memory);
        }
        if (prefRes.data?.ai_config) {
          setAiProvider(prefRes.data.ai_config.provider || 'ALTOS Deterministic Demo Engine');
          setDemoMode(Boolean(prefRes.data.ai_config.demo_mode));
        }
        if (Array.isArray(intRes.data)) {
          setIntegrations(intRes.data);
        }
      } catch (err) {
        console.error('Failed to load settings', err);
      }
    };
    loadSettings();
  }, []);

  const handleToggleIntegration = async (provider: string) => {
    try {
      const res = await toggleIntegration(provider);
      setIntegrations((prev) =>
        prev.map((item) => (item.provider === provider ? { ...item, status: res.data.status } : item))
      );
      setNotice(`Updated ${PROVIDER_LABELS[provider] || provider} status to "${res.data.status}".`);
    } catch {
      setNotice('Failed to update integration status.');
    }
  };

  const persistMemory = async (nextMemory: Record<string, string>, msg: string) => {
    setMemoryMap(nextMemory);
    try {
      await updatePreferences({ ai_memory: nextMemory });
      setNotice(msg);
    } catch {
      setNotice('Saved locally (backend sync unavailable).');
    }
  };

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newVal.trim()) return;
    const next = { ...memoryMap, [newKey.trim()]: newVal.trim() };
    setNewKey('');
    setNewVal('');
    await persistMemory(next, 'Added AI memory preference.');
  };

  const handleRemoveMemory = async (key: string) => {
    const next = { ...memoryMap };
    delete next[key];
    await persistMemory(next, `Removed "${key}" from AI memory.`);
  };

  const handleClearAll = async () => {
    await persistMemory({}, 'Cleared stored AI memory.');
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <Settings className="text-purple-400" />
            Settings, Trust & AI Governance
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure multi-agent permissions, integration adapters, and human-in-the-loop authorization levels
          </p>
        </div>
        <Badge variant="default">{aiProvider}</Badge>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
          {notice}
        </div>
      )}

      {/* Connected Integrations & Demo Mode */}
      <div
        className="p-6 rounded-2xl border space-y-4"
        style={{ background: '#0d1117', borderColor: '#30363d' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#30363d]">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Key size={18} className="text-purple-400" />
              Connected Service Adapters
            </h2>
            <p className="text-xs text-slate-400">
              Adapters allow ALTOS to read calendars, triage emails, and parse financial notices.
            </p>
          </div>
          <Badge variant="purple">
            {demoMode ? 'Hackathon Demo Mode Enabled' : 'Live Gemini API Enabled'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {integrations.map((int) => (
            <div
              key={int.id}
              className="p-4 rounded-xl bg-[#161b22] border border-[#30363d] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold text-slate-200">
                  {PROVIDER_LABELS[int.provider] || int.provider}
                </div>
                <div className="text-xs text-slate-500 mt-1 capitalize">
                  Status: {int.status}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2
                    size={14}
                    className={int.status === 'disconnected' ? 'text-slate-500' : 'text-emerald-400'}
                  />
                  <span
                    className={`text-[11px] font-medium ${
                      int.status === 'disconnected' ? 'text-slate-500' : 'text-emerald-400'
                    }`}
                  >
                    {int.status === 'disconnected' ? 'Paused' : 'Ready'}
                  </span>
                </div>
                <button
                  onClick={() => handleToggleIntegration(int.provider)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#0d1117] border border-[#30363d] text-slate-300 hover:border-purple-500/50"
                >
                  Toggle
                </button>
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
            onClick={handleClearAll}
            className="text-xs text-rose-400 hover:underline"
          >
            Clear All Memory
          </button>
        </div>

        <form onSubmit={handleAddMemory} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="text"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            placeholder="Preference key (e.g., Focus Hours)"
            className="sm:col-span-4 px-3 py-2 rounded-xl bg-[#161b22] border border-[#30363d] text-xs text-slate-100 focus:outline-none focus:border-purple-500"
          />
          <input
            type="text"
            value={newVal}
            onChange={(e) => setNewVal(e.target.value)}
            placeholder="Preference value..."
            className="sm:col-span-6 px-3 py-2 rounded-xl bg-[#161b22] border border-[#30363d] text-xs text-slate-100 focus:outline-none focus:border-purple-500"
          />
          <button
            type="submit"
            className="sm:col-span-2 flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500"
          >
            <Plus size={14} />
            Add
          </button>
        </form>

        <div className="space-y-2.5">
          {Object.entries(memoryMap).length === 0 ? (
            <p className="text-xs text-slate-500">No AI memory preferences stored.</p>
          ) : (
            Object.entries(memoryMap).map(([key, value]) => (
              <div
                key={key}
                className="p-3.5 rounded-xl bg-[#161b22] border border-[#30363d] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-purple-300">{key}: </span>
                  <span className="text-xs text-slate-300 break-words">{String(value)}</span>
                </div>
                <button
                  onClick={() => handleRemoveMemory(key)}
                  className="text-xs text-slate-500 hover:text-rose-400 transition-colors shrink-0"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
