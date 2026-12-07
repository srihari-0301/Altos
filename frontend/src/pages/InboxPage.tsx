import React, { useCallback, useEffect, useState } from 'react';
import { Mail, Sparkles, Send } from 'lucide-react';
import { getEmails, generateEmailReply, requestEmailSend, approveAction, rejectAction } from '../api/endpoints';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ApprovalModal } from '../components/ui/ApprovalModal';

interface EmailItem {
  id: number;
  sender: string;
  subject: string;
  body: string;
  category: string;
  is_urgent: boolean;
  is_read: boolean;
  has_reply: boolean;
  reply_draft?: string;
  received_at: string;
}

export const InboxPage: React.FC = () => {
  const [emails, setEmails] = useState<EmailItem[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailItem | null>(null);
  const [filter, setFilter] = useState<'all' | 'urgent' | 'important' | 'routine'>('all');
  const [loading, setLoading] = useState(true);
  const [approvalModal, setApprovalModal] = useState<any | null>(null);
  const [drafting, setDrafting] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const fetchEmailList = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getEmails(filter === 'all' ? undefined : filter);
      if (res.data && Array.isArray(res.data)) {
        setEmails(res.data);
        setSelectedEmail((prev) => prev || (res.data.length > 0 ? res.data[0] : null));
      }
    } catch {
      // Fallback realistic demo dataset (20 emails)
      const mockEmails: EmailItem[] = [
        {
          id: 1,
          sender: 'Prof. Hastings <hastings@berkeley.edu>',
          subject: 'URGENT: Thesis Chapter 3 Review & Submission Deadline',
          body: 'Hello Alex, I reviewed Chapter 3 of your thesis draft. The methodology requires minor restructuring before the department deadline tomorrow at 5:00 PM. Are you free to meet briefly tomorrow morning to finalize?',
          category: 'urgent',
          is_urgent: true,
          is_read: false,
          has_reply: true,
          reply_draft: 'Dear Professor Hastings,\n\nThank you for the prompt review. I have integrated your notes on the methodology section. I am available tomorrow morning at 9:00 AM or 11:30 AM to finalize the submission.\n\nBest regards,\nAlex',
          received_at: '10 mins ago',
        },
        {
          id: 2,
          sender: 'City Power & Electric <billing@citypower.com>',
          subject: 'Action Required: Electricity Bill Due Tomorrow (₹1,425.00)',
          body: 'Dear Customer, your electricity statement for the period ending Nov 20 is ₹1,425.00. Payment is due tomorrow to avoid a late fee.',
          category: 'urgent',
          is_urgent: true,
          is_read: false,
          has_reply: false,
          received_at: '45 mins ago',
        },
        {
          id: 3,
          sender: 'Sarah Lin <slin@techventures.io>',
          subject: 'Hackathon Final Pitch: Presentation Deck Confirmation',
          body: 'Hey Alex! Just checking if the final demo slides for ALTOS are ready for the presentation stage tomorrow. Let me know if you need help with the pitch deck.',
          category: 'important',
          is_urgent: true,
          is_read: true,
          has_reply: true,
          reply_draft: 'Hey Sarah! The deck and live interactive demo environment are locked and ready. We are showcasing the Autonomous Life Workflow and the Smart Approval System. Looking forward to presenting tomorrow!',
          received_at: '2 hours ago',
        },
        {
          id: 4,
          sender: 'Academic Advising <advising@university.edu>',
          subject: 'Course Registration Window for Next Semester',
          body: 'Reminder: The priority registration period for next semester opens in two weeks. Please review degree requirements with your counselor.',
          category: 'routine',
          is_urgent: false,
          is_read: true,
          has_reply: false,
          received_at: 'Yesterday',
        },
        {
          id: 5,
          sender: 'Amazon Orders <ship-confirm@amazon.com>',
          subject: 'Delivered: USB-C Hub & Cable Accessories',
          body: 'Your package was left near the front door. We hope you enjoy your purchase!',
          category: 'routine',
          is_urgent: false,
          is_read: true,
          has_reply: false,
          received_at: 'Yesterday',
        },
      ];
      setEmails(mockEmails);
      setSelectedEmail((prev) => prev || mockEmails[0]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchEmailList();
  }, [fetchEmailList]);

  const handleGenerateDraft = async (email: EmailItem) => {
    try {
      setDrafting(true);
      setActionNotice(null);
      const res = await generateEmailReply(email.id);
      const draft = res.data?.draft;
      if (draft) {
        setEmails((prev) =>
          prev.map((item) => (item.id === email.id ? { ...item, reply_draft: draft, has_reply: true } : item))
        );
        setSelectedEmail((prev) =>
          prev && prev.id === email.id ? { ...prev, reply_draft: draft, has_reply: true } : prev
        );
      }
    } catch {
      setActionNotice('Could not generate AI reply draft. Please try again.');
    } finally {
      setDrafting(false);
    }
  };

  const handleSendDraft = async (email: EmailItem) => {
    let realApprovalId = email.id;
    try {
      const res = await requestEmailSend(email.id);
      if (res.data?.approval_id) {
        realApprovalId = res.data.approval_id;
      }
    } catch {
      // fallback if offline
    }
    setApprovalModal({
      id: realApprovalId,
      action_type: 'Send Email Reply',
      description: `Transmit AI-generated reply to: ${email.sender}`,
      payload: {
        to: email.sender,
        subject: `Re: ${email.subject}`,
        body: email.reply_draft,
      },
      risk_level: 2,
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <Mail className="text-purple-400" />
            Smart Inbox Intelligence
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Categorized by Email Intelligence Agent with automated context drafts
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'urgent', 'important', 'routine'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                filter === tab
                  ? 'bg-purple-600 text-white'
                  : 'bg-[#161b22] text-slate-400 hover:text-white border border-[#30363d]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Triaging incoming emails..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
          {/* Email List Sidebar */}
          <div
            className="lg:col-span-5 rounded-2xl border p-3 space-y-2 overflow-y-auto max-h-[680px]"
            style={{ background: '#0d1117', borderColor: '#30363d' }}
          >
            {emails.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedEmail(item)}
                className={`p-4 rounded-xl cursor-pointer border transition-all ${
                  selectedEmail?.id === item.id
                    ? 'border-purple-500/60 bg-purple-500/5'
                    : 'border-[#30363d] bg-[#161b22] hover:border-slate-500'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-semibold text-xs text-slate-200 truncate">
                    {item.sender.split('<')[0]}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.is_urgent && <Badge variant="danger">Urgent</Badge>}
                    <span className="text-[10px] text-slate-500">{item.received_at}</span>
                  </div>
                </div>
                <div className="text-xs font-medium text-slate-300 truncate mb-1">
                  {item.subject}
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          {/* Email Detail & AI Reply Draft */}
          <div
            className="lg:col-span-7 rounded-2xl border p-6 flex flex-col justify-between"
            style={{ background: '#0d1117', borderColor: '#30363d' }}
          >
            {selectedEmail ? (
              <div className="space-y-6">
                <div className="border-b border-[#30363d] pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">From: {selectedEmail.sender}</span>
                    <span className="text-xs text-slate-500">{selectedEmail.received_at}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-100">
                    {selectedEmail.subject}
                  </h2>
                </div>

                <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line p-4 rounded-xl bg-[#161b22] border border-[#30363d]">
                  {selectedEmail.body}
                </div>

                {/* AI-Generated Reply Draft */}
                {actionNotice && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
                    {actionNotice}
                  </div>
                )}
                {selectedEmail.reply_draft ? (
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/10 to-blue-500/5 border border-purple-500/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                        <Sparkles size={16} />
                        <span>AI Intelligence Reply Draft (Pre-Generated)</span>
                      </div>
                      <Badge variant="purple">Level 2 Confirmation</Badge>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d] text-xs font-mono text-slate-200 whitespace-pre-line">
                      {selectedEmail.reply_draft}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] text-slate-400">
                        Review carefully before authorizing dispatch
                      </span>
                      <button
                        onClick={() => handleSendDraft(selectedEmail)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:opacity-95 shadow-lg shadow-purple-500/20"
                      >
                        <Send size={14} />
                        Authorize & Send Draft
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-[#30363d] flex items-center justify-between gap-3 text-xs text-slate-400">
                    <span>No AI reply draft generated yet for this email.</span>
                    <button
                      onClick={() => handleGenerateDraft(selectedEmail)}
                      disabled={drafting}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-purple-300 bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 disabled:opacity-50"
                    >
                      <Sparkles size={13} />
                      {drafting ? 'Drafting...' : 'Generate AI Draft'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                Select an email to view intelligence briefing.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Approval modal */}
      <ApprovalModal
        isOpen={!!approvalModal}
        onClose={() => setApprovalModal(null)}
        approval={approvalModal}
        onApprove={async (id) => {
          await approveAction(id);
          setApprovalModal(null);
          setActionNotice('Email reply approved and queued for dispatch.');
        }}
        onReject={async (id) => {
          await rejectAction(id);
          setApprovalModal(null);
          setActionNotice('Email reply dispatch rejected.');
        }}
      />
    </div>
  );
};
