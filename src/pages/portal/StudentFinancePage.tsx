import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AlertCircle, CreditCard, Printer, RefreshCw, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  getAcademicSessions,
  getFeeCategories,
  getOwnPayments,
  getSchoolFees,
  initiatePayment,
  verifyGatewayPayment,
} from '../../lib/api';
import { formatDate, formatDateTime, formatNaira } from '../../lib/format';
import { flutterwavePublicKey, paystackPublicKey } from '../../lib/supabase';
import type {
  AcademicSession,
  FeeCategory,
  PaymentGateway,
  PaymentRecord,
  SchoolFee,
  StudentRecord,
} from '../../types/portal';

interface OutletCtx {
  student: StudentRecord | null;
}

export const StudentFinancePage: React.FC<{ tab: 'fees' | 'payments' | 'history' }> = ({ tab }) => {
  const { student } = useOutletContext<OutletCtx>();
  const { showToast } = useToast();

  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [categories, setCategories] = useState<FeeCategory[]>([]);
  const [fees, setFees] = useState<SchoolFee[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  const [selectedFeeId, setSelectedFeeId] = useState<string>('');
  const [gateway, setGateway] = useState<PaymentGateway>('paystack');
  const [submitting, setSubmitting] = useState(false);
  const [verifyingRef, setVerifyingRef] = useState<string | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);

  const loadFinance = async () => {
    if (!student) return;
    const [sess, cats, f, pay] = await Promise.all([
      getAcademicSessions(),
      getFeeCategories(),
      getSchoolFees(),
      getOwnPayments(student.id),
    ]);
    setSessions(sess);
    setCategories(cats);
    setFees(f);
    setPayments(pay);
  };

  useEffect(() => {
    loadFinance();
  }, [student?.id]);

  if (!student) return null;

  const currentSession =
    sessions.find((s) => s.id === student.current_session_id) ||
    sessions.find((s) => s.is_current) ||
    sessions[0];

  const catMap = new Map(categories.map((c) => [c.id, c]));

  const applicableFees = fees.filter(
    (f) =>
      (!f.session_id || f.session_id === currentSession?.id) &&
      (!f.programme_id || f.programme_id === student.programme_id) &&
      (!f.department_id || f.department_id === student.department_id) &&
      (!f.academic_level || f.academic_level === student.academic_level)
  );

  useEffect(() => {
    if (!selectedFeeId && applicableFees.length > 0) {
      setSelectedFeeId(applicableFees[0].id);
    }
  }, [applicableFees.length]);

  const totalBilled = applicableFees.reduce((s, f) => s + f.amount_ngn, 0);
  const totalVerified = payments
    .filter((p) => p.status === 'verified')
    .reduce((s, p) => s + p.amount_ngn, 0);
  const outstanding = Math.max(0, totalBilled - totalVerified);

  const chosenFee = applicableFees.find((f) => f.id === selectedFeeId);

  const handleInitiatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosenFee || !currentSession) return;
    setSubmitting(true);
    try {
      const created = await initiatePayment(student.id, {
        session_id: currentSession.id,
        fee_id: chosenFee.id,
        description: chosenFee.title,
        amount_ngn: chosenFee.amount_ngn,
        gateway,
      });
      await loadFinance();
      showToast(
        `Payment reference ${created.reference} created with status "${created.status.replace(
          /_/g,
          ' '
        )}". It will only be marked verified after gateway or Bursary confirmation.`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to initiate payment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyGateway = async (pay: PaymentRecord) => {
    setVerifyingRef(pay.reference);
    try {
      const res = await verifyGatewayPayment(pay.reference, pay.gateway);
      await loadFinance();
      if (res.verified) {
        showToast(`Payment ${pay.reference} verified and official receipt issued!`);
      } else {
        showToast(`Verification status: ${res.status}`, 'info');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Verification error.', 'error');
    } finally {
      setVerifyingRef(null);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Financial Summary */}
      <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase text-[#174A8B]">Total Session Fees</p>
          <p className="mt-1.5 font-serif text-3xl font-bold text-[#0B1D3A]">
            {formatNaira(totalBilled)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase text-emerald-700">Verified Payments</p>
          <p className="mt-1.5 font-serif text-3xl font-bold text-emerald-800">
            {formatNaira(totalVerified)}
          </p>
        </div>
        <div className="rounded-xl border border-[#C9A85C]/50 bg-[#0B1D3A] p-5 text-white shadow-xs">
          <p className="text-xs font-bold uppercase text-[#C9A85C]">Outstanding Balance</p>
          <p className="mt-1.5 font-serif text-3xl font-bold">{formatNaira(outstanding)}</p>
        </div>
      </div>

      {/* School Fees Breakdown */}
      {(tab === 'fees' || tab === 'payments') && (
        <div className="no-print rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h1 className="font-serif text-2xl font-bold text-[#0B1D3A]">
            School Fees Breakdown ({currentSession?.name})
          </h1>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-[#174A8B]">
                  <th className="py-2.5 pr-4">Fee Item</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Due Date</th>
                  <th className="py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applicableFees.map((f) => (
                  <tr key={f.id}>
                    <td className="py-3 pr-4 font-semibold text-[#0B1D3A]">{f.title}</td>
                    <td className="py-3 pr-4 text-xs">{catMap.get(f.category_id)?.name}</td>
                    <td className="py-3 pr-4 text-xs">{formatDate(f.due_date)}</td>
                    <td className="py-3 text-right font-bold">{formatNaira(f.amount_ngn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Initiate Payment Form */}
      {tab === 'payments' && (
        <div className="no-print rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">Initiate Fee Payment</h2>
          <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-xs text-[#0B1D3A]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#174A8B]" />
            <div>
              <p className="font-bold">Secure Payment Verification Policy</p>
              <p className="mt-0.5 leading-relaxed">
                Transactions are never automatically marked successful on the frontend. Status stays{' '}
                <strong>Pending / Pending Verification</strong> until confirmed by Paystack /
                Flutterwave server verification (
                {paystackPublicKey || flutterwavePublicKey
                  ? 'Public key detected'
                  : 'Gateway API keys not yet supplied in .env'}
                ) or verified by the Bursary Office.
              </p>
            </div>
          </div>

          <form onSubmit={handleInitiatePayment} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                Select Fee Item *
              </label>
              <select
                value={selectedFeeId}
                onChange={(e) => setSelectedFeeId(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                {applicableFees.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.title} — {formatNaira(f.amount_ngn)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                Payment Channel *
              </label>
              <select
                value={gateway}
                onChange={(e) => setGateway(e.target.value as PaymentGateway)}
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="paystack">Paystack Checkout</option>
                <option value="flutterwave">Flutterwave Checkout</option>
                <option value="bank_transfer">Bank Transfer (Bursary Verification)</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={submitting || !chosenFee || student.approval_status !== 'approved'}
                className="inline-flex items-center gap-2 rounded-md bg-[#0B1D3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#174A8B] disabled:opacity-50"
              >
                <CreditCard className="h-4 w-4 text-[#C9A85C]" />
                <span>
                  {submitting
                    ? 'Creating Payment Record...'
                    : `Create Payment Reference (${formatNaira(chosenFee?.amount_ngn ?? 0)})`}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment History Table */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">Payment History</h2>
        {payments.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            <AlertCircle className="mx-auto h-7 w-7 text-slate-400" />
            <p className="mt-2">No payment transactions have been recorded yet.</p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-[#174A8B]">
                  <th className="py-2.5 pr-3">Reference</th>
                  <th className="py-2.5 pr-3">Description</th>
                  <th className="py-2.5 pr-3">Channel</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3 text-right">Amount</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Receipt / Verify</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-3 font-mono text-xs font-bold text-[#0B1D3A]">
                      {p.reference}
                    </td>
                    <td className="py-3 pr-3 font-medium">{p.description}</td>
                    <td className="py-3 pr-3 text-xs uppercase">{p.gateway.replace('_', ' ')}</td>
                    <td className="py-3 pr-3 text-xs">{formatDateTime(p.created_at)}</td>
                    <td className="py-3 pr-3 text-right font-bold">{formatNaira(p.amount_ngn)}</td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="py-3 text-right">
                      {p.status === 'verified' && p.receipt ? (
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(p)}
                          className="inline-flex items-center gap-1 rounded bg-[#0B1D3A] px-3 py-1 text-xs font-semibold text-[#C9A85C] hover:bg-[#174A8B]"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Receipt</span>
                        </button>
                      ) : p.gateway !== 'bank_transfer' && p.status === 'pending' ? (
                        <button
                          type="button"
                          disabled={verifyingRef === p.reference}
                          onClick={() => handleVerifyGateway(p)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-[#174A8B] hover:border-[#174A8B]"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Verify</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Awaiting verification</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Printable Receipt Card */}
      {selectedReceipt && selectedReceipt.receipt && (
        <div className="print-area rounded-xl border-2 border-[#C9A85C] bg-white p-6 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#174A8B]">
                FREE JMI – CJMRC Bursary Office
              </p>
              <h3 className="font-serif text-2xl font-bold text-[#0B1D3A]">
                Official Payment Receipt
              </h3>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-md bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white"
            >
              <Printer className="h-3.5 w-3.5 text-[#C9A85C]" />
              <span>Print Receipt</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <p>
              <strong>Receipt No:</strong> {selectedReceipt.receipt.receipt_number}
            </p>
            <p>
              <strong>Payment Ref:</strong> {selectedReceipt.reference}
            </p>
            <p>
              <strong>Student:</strong> {student.full_name} ({student.student_number})
            </p>
            <p>
              <strong>Issued:</strong> {formatDateTime(selectedReceipt.receipt.issued_at)}
            </p>
            <p>
              <strong>Description:</strong> {selectedReceipt.description}
            </p>
            <p>
              <strong>Amount Paid:</strong>{' '}
              <span className="font-bold text-emerald-800">
                {formatNaira(selectedReceipt.receipt.amount_ngn)}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
