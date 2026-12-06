import React, { useEffect, useState } from 'react';
import { DollarSign, RotateCcw, ShieldAlert, CreditCard } from 'lucide-react';
import { getBills, getRefunds, requestBillPayment, approveAction, rejectAction } from '../api/endpoints';
import { Badge } from '../components/ui/Badge';
import { ApprovalModal } from '../components/ui/ApprovalModal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const FinancialPage: React.FC = () => {
  const [bills, setBills] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeApproval, setActiveApproval] = useState<any | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [billsRes, refundsRes] = await Promise.all([
          getBills().catch(() => ({ data: [] })),
          getRefunds().catch(() => ({ data: [] })),
        ]);

        if (billsRes.data && Array.isArray(billsRes.data) && billsRes.data.length > 0) {
          setBills(billsRes.data);
        } else {
          setBills([
            {
              id: 1,
              name: 'City Power & Electric',
              amount: 120.00,
              due_date: 'Tomorrow',
              category: 'Utilities',
              is_paid: false,
              urgency: 'high',
            },
            {
              id: 2,
              name: 'High-Speed Fiber Internet',
              amount: 65.00,
              due_date: 'In 5 days',
              category: 'Utilities',
              is_paid: false,
              urgency: 'normal',
            },
            {
              id: 3,
              name: 'Cloud Infrastructure / Gemini API',
              amount: 42.50,
              due_date: 'In 12 days',
              category: 'Subscriptions',
              is_paid: false,
              urgency: 'normal',
            },
          ]);
        }

        if (refundsRes.data && Array.isArray(refundsRes.data) && refundsRes.data.length > 0) {
          setRefunds(refundsRes.data);
        } else {
          setRefunds([
            {
              id: 1,
              item_name: 'Defective Ergonomic Keyboard',
              amount: 89.99,
              requested_date: '3 days ago',
              deadline: '7 days remaining',
              status: 'Claim Submitted',
              merchant: 'TechStore Online',
            },
            {
              id: 2,
              item_name: 'Overcharged Ride Fare',
              amount: 18.50,
              requested_date: 'Nov 18',
              deadline: 'Under Review',
              status: 'Processing',
              merchant: 'Rideshare Inc',
            },
          ]);
        }
      } catch (err) {
        console.error('Financial data load error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handlePayClick = async (bill: any) => {
    let realApprovalId = bill.id + 500;
    try {
      const res = await requestBillPayment(bill.id);
      if (res.data?.approval_id) {
        realApprovalId = res.data.approval_id;
      }
    } catch {
      // fallback if offline
    }
    setActiveApproval({
      id: realApprovalId,
      action_type: 'Authorize Utility Payment',
      description: `Execute direct electronic bill payment of ₹${bill.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} to ${bill.name}.`,
      payload: {
        payee: bill.name,
        amount: bill.amount,
        account: 'Checking •••• 4821',
        due: bill.due_date,
      },
      risk_level: 3,
    });
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <DollarSign className="text-purple-400" />
            Financial Management & Refund Recovery
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Autonomous bill due date tracking, expense monitoring, and refund claim supervision
          </p>
        </div>

        <Badge variant="purple">Level 3 High-Risk Protected</Badge>
      </div>

      {/* Mandatory Regulatory / Safety Disclaimer */}
      <div className="p-3.5 rounded-xl bg-[#161b22] border border-[#30363d] text-xs text-slate-400 flex items-center gap-2">
        <ShieldAlert size={16} className="text-amber-400 shrink-0" />
        <span>
          <strong className="text-slate-300">Notice:</strong> ALTOS provides personal organizational assistance and informational payment reminders. It does not provide professional legal, tax, or investment advice.
        </span>
      </div>

      {loading ? (
        <LoadingSpinner text="Retrieving financial ledgers..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Bills Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                <CreditCard size={18} className="text-amber-400" />
                Upcoming Recurring Bills
              </h2>
              <span className="text-xs text-slate-500">
                Total Due: ₹{bills.reduce((acc, b) => acc + (b.is_paid ? 0 : Number(b.amount || 0)), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="space-y-3">
              {bills.map((bill) => (
                <div
                  key={bill.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    bill.urgency === 'high'
                      ? 'border-amber-500/40 bg-amber-500/5'
                      : 'border-[#30363d] bg-[#0d1117]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-100">
                          {bill.name}
                        </h3>
                        {bill.urgency === 'high' && (
                          <Badge variant="warning">Due Tomorrow</Badge>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Category: {bill.category} • Due: {bill.due_date}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xl font-bold text-slate-100">
                        ₹{bill.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <button
                        onClick={() => handlePayClick(bill)}
                        className="mt-2 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-all"
                      >
                        Authorize Pay
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Refund Recovery Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                <RotateCcw size={18} className="text-rose-400" />
                Pending Refund Recovery
              </h2>
              <span className="text-xs text-slate-500">
                Pending: ₹{refunds.reduce((acc, r) => acc + (r.status === 'received' ? 0 : Number(r.amount || 0)), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="space-y-3">
              {refunds.map((refund) => (
                <div
                  key={refund.id}
                  className="p-5 rounded-2xl border border-[#30363d] bg-[#0d1117]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-100">
                        {refund.item_name}
                      </h3>
                      <div className="text-xs text-slate-400 mt-1">
                        Merchant: {refund.merchant} • Requested: {refund.requested_date}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <Badge variant="blue">{refund.status}</Badge>
                        <span className="text-xs text-slate-500">{refund.deadline}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xl font-bold text-slate-100">
                        ₹{refund.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Level 3 Approval Modal */}
      <ApprovalModal
        isOpen={!!activeApproval}
        onClose={() => setActiveApproval(null)}
        approval={activeApproval}
        onApprove={async (id) => {
          await approveAction(id);
          setActiveApproval(null);
        }}
        onReject={async (id) => {
          await rejectAction(id);
          setActiveApproval(null);
        }}
      />
    </div>
  );
};
