import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, CreditCard, FileSpreadsheet, Users } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import {
  getAllPaymentsAdmin,
  getAllResultsAdmin,
  getAllStudents,
  getAuditLogs,
  getCourses,
  getSchoolFees,
} from '../../lib/api';
import { formatDateTime, formatNaira } from '../../lib/format';
import type {
  AuditLog,
  Course,
  PaymentRecord,
  SchoolFee,
  StudentRecord,
  StudentResult,
} from '../../types/portal';

export const AdminOverviewTab: React.FC = () => {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [fees, setFees] = useState<SchoolFee[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    Promise.all([
      getAllStudents(),
      getCourses(),
      getAllResultsAdmin().catch(() => []),
      getSchoolFees(),
      getAllPaymentsAdmin().catch(() => []),
      getAuditLogs().catch(() => []),
    ]).then(([st, crs, res, f, pay, aud]) => {
      setStudents(st);
      setCourses(crs);
      setResults(res);
      setFees(f);
      setPayments(pay);
      setLogs(aud);
    });
  }, []);

  const pendingStudents = students.filter((s) => s.approval_status === 'pending').length;
  const approvedStudents = students.filter((s) => s.approval_status === 'approved').length;
  const publishedResults = results.filter((r) => r.status === 'published').length;

  const verifiedTotal = payments
    .filter((p) => p.status === 'verified')
    .reduce((sum, p) => sum + p.amount_ngn, 0);
  const feeScheduleSum = fees.reduce((sum, f) => sum + f.amount_ngn, 0);
  const estimatedOutstanding = Math.max(0, approvedStudents * feeScheduleSum - verifiedTotal);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">
          Institutional Administration Overview
        </h1>
        <p className="mt-1 text-xs text-[#202B3C]/70">
          Live database metrics across admissions, academic curriculum, examination results, and
          bursary operations.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#174A8B]">
            <span className="text-xs font-bold uppercase">Total Students</span>
            <Users className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A]">{students.length}</p>
          <p className="text-xs text-slate-500">{approvedStudents} approved accounts</p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-xs font-bold uppercase">Pending Registrations</span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-amber-900">{pendingStudents}</p>
          <p className="text-xs text-amber-800/80">Awaiting admission review</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#174A8B]">
            <span className="text-xs font-bold uppercase">Total Courses</span>
            <BookOpen className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A]">{courses.length}</p>
          <p className="text-xs text-slate-500">Active catalogue courses</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#174A8B]">
            <span className="text-xs font-bold uppercase">Published Results</span>
            <FileSpreadsheet className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A]">{publishedResults}</p>
          <p className="text-xs text-slate-500">{results.length} total result records</p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-bold uppercase">Verified Payments</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-emerald-900">
            {formatNaira(verifiedTotal)}
          </p>
          <p className="text-xs text-emerald-800/80">
            {payments.filter((p) => p.status === 'verified').length} verified transactions
          </p>
        </div>

        <div className="rounded-xl border border-[#C9A85C]/40 bg-[#0B1D3A] p-5 text-white shadow-xs">
          <div className="flex items-center justify-between text-[#C9A85C]">
            <span className="text-xs font-bold uppercase">Estimated Outstanding Fees</span>
            <CreditCard className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold">{formatNaira(estimatedOutstanding)}</p>
          <p className="text-xs text-white/70">Across approved students</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-serif text-xl font-bold text-[#0B1D3A]">
            Recent Student Registrations
          </h2>
          {students.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">No student registrations yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {students.slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-bold text-[#0B1D3A]">{s.full_name}</p>
                    <p className="text-slate-500">
                      {s.email} • {s.academic_level}L
                    </p>
                  </div>
                  <StatusBadge status={s.approval_status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-serif text-xl font-bold text-[#0B1D3A]">
            Recent Payments &amp; Audit Activities
          </h2>
          {payments.length === 0 && logs.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">No transactions or logs yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {payments.slice(0, 3).map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-bold text-[#0B1D3A]">{p.reference}</p>
                    <p className="text-slate-500">{formatNaira(p.amount_ngn)}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
              {logs.slice(0, 3).map((l) => (
                <div key={l.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-[#174A8B]">{l.action}</p>
                    <p className="text-slate-500">{l.actor_email}</p>
                  </div>
                  <span className="text-slate-400">{formatDateTime(l.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
