import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Plus, Sparkles, CheckCircle, Clock, Copy } from 'lucide-react';
import {
  getRefunds,
  createRefund,
  updateRefund,
  generateRefundFollowup,
} from '../api/endpoints';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

interface RefundItem {
  id: number;
  item_name: string;
  amount: number;
  requested_date: string;
  deadline?: string | null;
  status: string;
  notes: string;
}

export const RefundsPage: React.FC = () => {
  const [refunds, setRefunds] = useState<RefundItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemName, setItemName] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [followupDraft, setFollowupDraft] = useState<{ id: number; text: string } | null>(null);
  const [generatingId, setGeneratingId] = useState<number | null>(null);

  const loadRefunds = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getRefunds();
      if (Array.isArray(res.data)) setRefunds(res.data);
    } catch (err) {
      console.error('Failed to load refunds', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRefunds();
  }, [loadRefunds]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !amount) return;
    try {
      const res = await createRefund({
        item_name: itemName.trim(),
        amount: parseFloat(amount),
        notes: notes.trim(),
      });
      setRefunds((prev) => [res.data, ...prev]);
      setItemName('');
      setAmount('');
      setNotes('');
    } catch (err) {
      console.error('Failed to create refund', err);
    }
  };

  const handleMarkReceived = async (id: number) => {
    try {
      const res = await updateRefund(id, { status: 'received' });
      setRefunds((prev) => prev.map((r) => (r.id === id ? res.data : r)));
    } catch (err) {
      console.error('Failed to update refund', err);
    }
  };

  const handleFollowup = async (id: number) => {
    try {
      setGeneratingId(id);
      const res = await generateRefundFollowup(id);
      setFollowupDraft({ id, text: res.data.followup_draft });
    } catch (err) {
      console.error('Failed to generate follow-up', err);
    } finally {
      setGeneratingId(null);
    }
  };

  const pending = refunds.filter((r) => r.status !== 'received');
  const completed = refunds.filter((r) => r.status === 'received');
  const pendingTotal = pending.reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <RotateCcw className="text-purple-400" />
            Refund Tracker
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor pending & completed refunds, deadlines, and AI-drafted follow-up messages
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="warning">{pending.length} Pending (₹{pendingTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})</Badge>
          <Badge variant="success">{completed.length} Completed</Badge>
        </div>
      </div>

      {/* Add Refund Form */}
      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 rounded-xl"
        style={{ background: '#161b22', border: '1px solid #30363d' }}
      >
        <input
          type="text"
          placeholder="Item or vendor name..."
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm bg-slate-950 border border-slate-800 text-slate-100"
          required
        />
        <input
          type="number"
          step="0.01"
          placeholder="Amount (₹)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm bg-slate-950 border border-slate-800 text-slate-100"
          required
        />
        <input
          type="text"
          placeholder="Notes / RMA ticket..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm bg-slate-950 border border-slate-800 text-slate-100"
        />
        <button
          type="submit"
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}
        >
          <Plus size={16} /> Add Refund
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            {refunds.map((r) => (
              <div
                key={r.id}
                className="p-5 rounded-xl space-y-3"
                style={{ background: '#161b22', border: '1px solid #30363d' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-100">{r.item_name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Requested: {new Date(r.requested_date).toLocaleDateString()}
                      {r.deadline ? ` • Deadline: ${new Date(r.deadline).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-slate-100">₹{r.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    <Badge variant={r.status === 'received' ? 'success' : 'warning'}>
                      {r.status}
                    </Badge>
                  </div>
                </div>
                {r.notes && <p className="text-sm text-slate-400">{r.notes}</p>}
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => handleFollowup(r.id)}
                    disabled={generatingId === r.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/30"
                  >
                    <Sparkles size={13} />
                    {generatingId === r.id ? 'Drafting...' : 'Draft Follow-up'}
                  </button>
                  {r.status !== 'received' && (
                    <button
                      onClick={() => handleMarkReceived(r.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30"
                    >
                      <CheckCircle size={13} /> Mark Received
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div
            className="p-5 rounded-xl h-fit"
            style={{ background: '#161b22', border: '1px solid #30363d' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Clock size={16} className="text-blue-400" />
                AI Follow-up Message Draft
              </h2>
              {followupDraft && (
                <button
                  onClick={() => navigator.clipboard?.writeText(followupDraft.text)}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
                >
                  <Copy size={13} /> Copy
                </button>
              )}
            </div>
            {followupDraft ? (
              <pre className="whitespace-pre-wrap text-sm text-slate-300 bg-slate-950 p-4 rounded-lg border border-slate-800 font-sans">
                {followupDraft.text}
              </pre>
            ) : (
              <p className="text-sm text-slate-500">
                Select any refund and click "Draft Follow-up" to generate a polite, firm follow-up message.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
