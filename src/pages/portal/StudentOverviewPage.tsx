import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
} from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import {
  getAcademicSessions,
  getAnnouncements,
  getDepartments,
  getOwnPayments,
  getOwnPublishedResults,
  getOwnRegistrations,
  getProgrammes,
  getSchoolFees,
} from '../../lib/api';
import { formatDate, formatNaira } from '../../lib/format';
import type {
  AcademicSession,
  Announcement,
  CourseRegistration,
  Department,
  PaymentRecord,
  Programme,
  SchoolFee,
  StudentRecord,
  StudentResult,
} from '../../types/portal';

interface OutletCtx {
  student: StudentRecord | null;
}

export const StudentOverviewPage: React.FC = () => {
  const { student } = useOutletContext<OutletCtx>();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [registrations, setRegistrations] = useState<CourseRegistration[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [fees, setFees] = useState<SchoolFee[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    if (!student) return;
    Promise.all([
      getDepartments(),
      getProgrammes(),
      getAcademicSessions(),
      getOwnRegistrations(student.id),
      getOwnPublishedResults(student.id),
      getSchoolFees(),
      getOwnPayments(student.id),
      getAnnouncements(false),
    ]).then(([d, p, s, reg, res, f, pay, ann]) => {
      setDepartments(d);
      setProgrammes(p);
      setSessions(s);
      setRegistrations(reg);
      setResults(res);
      setFees(f);
      setPayments(pay);
      setAnnouncements(ann.slice(0, 4));
    });
  }, [student?.id]);

  if (!student) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
        Loading your academic profile...
      </div>
    );
  }

  const dept = departments.find((d) => d.id === student.department_id);
  const prog = programmes.find((p) => p.id === student.programme_id);
  const sess = sessions.find((s) => s.id === student.current_session_id) || sessions.find((s) => s.is_current);

  const totalUnits = registrations.reduce((sum, r) => sum + (r.course?.units ?? 0), 0);

  const applicableFees = fees.filter(
    (f) =>
      (!f.session_id || f.session_id === sess?.id) &&
      (!f.programme_id || f.programme_id === student.programme_id) &&
      (!f.department_id || f.department_id === student.department_id) &&
      (!f.academic_level || f.academic_level === student.academic_level)
  );
  const totalBilled = applicableFees.reduce((sum, f) => sum + f.amount_ngn, 0);
  const totalVerifiedPaid = payments
    .filter((p) => p.status === 'verified')
    .reduce((sum, p) => sum + p.amount_ngn, 0);
  const outstandingBalance = Math.max(0, totalBilled - totalVerifiedPaid);

  const paymentStatus =
    totalBilled === 0
      ? 'No Fees Billed'
      : outstandingBalance === 0
        ? 'Verified & Cleared'
        : totalVerifiedPaid > 0
          ? 'Partial Payment'
          : 'Unpaid / Pending';

  return (
    <div className="animate-fade-in space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-[#C9A85C]/30 bg-[#0B1D3A] p-6 text-white shadow-xs sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {student.avatar_url ? (
              <img
                src={student.avatar_url}
                alt={student.full_name}
                className="h-16 w-16 rounded-full border-2 border-[#C9A85C] object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#C9A85C] bg-[#174A8B] font-serif text-2xl font-bold text-[#C9A85C]">
                {student.full_name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A85C]">
                Welcome back,
              </p>
              <h1 className="font-serif text-2xl font-bold sm:text-3xl">{student.full_name}</h1>
              <p className="mt-1 text-xs text-white/80">
                Student ID: <strong>{student.student_number || 'Pending Assignment'}</strong> •{' '}
                {prog?.name || 'Programme'} • {student.academic_level} Level
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs">
            <p className="text-white/65">Current Session</p>
            <p className="font-serif text-lg font-bold text-[#C9A85C]">{sess?.name || '—'}</p>
            <p className="text-[11px] text-white/75">{dept?.name || 'Department'}</p>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#174A8B]">
            <span className="text-xs font-bold uppercase tracking-wider">Registered Courses</span>
            <BookOpen className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A]">
            {registrations.length}
          </p>
          <p className="mt-1 text-xs text-[#202B3C]/70">{totalUnits} Total Registered Units</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#174A8B]">
            <span className="text-xs font-bold uppercase tracking-wider">Published Results</span>
            <FileSpreadsheet className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A]">{results.length}</p>
          <p className="mt-1 text-xs text-[#202B3C]/70">Approved academic records</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#174A8B]">
            <span className="text-xs font-bold uppercase tracking-wider">Outstanding Fees</span>
            <CreditCard className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A]">
            {formatNaira(outstandingBalance)}
          </p>
          <p className="mt-1 text-xs text-[#202B3C]/70">Status: {paymentStatus}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#174A8B]">
            <span className="text-xs font-bold uppercase tracking-wider">Academic Level</span>
            <GraduationCap className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A]">
            {student.academic_level}L
          </p>
          <div className="mt-1">
            <StatusBadge status={student.approval_status} />
          </div>
        </div>
      </div>

      {/* Recent Results + Latest Announcements */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-serif text-xl font-bold text-[#0B1D3A]">Recent Academic Results</h2>
            <Link to="/portal/results" className="text-xs font-semibold text-[#174A8B] hover:underline">
              Full Transcript →
            </Link>
          </div>
          {results.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No published examination results are available yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {results.slice(0, 5).map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-[#0B1D3A]">{r.course?.code}</p>
                    <p className="text-xs text-[#202B3C]/70">{r.course?.title}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded bg-[#0B1D3A] px-2.5 py-0.5 text-xs font-bold text-[#C9A85C]">
                      {r.grade}
                    </span>
                    <p className="mt-0.5 text-[11px] text-slate-500">{r.total_score}%</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#0B1D3A]">
              <Bell className="h-4 w-4 text-[#C9A85C]" />
              <span>Latest Announcements</span>
            </h2>
            <Link
              to="/portal/announcements"
              className="text-xs font-semibold text-[#174A8B] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold uppercase text-[#174A8B]">{a.category}</span>
                  <span className="text-slate-500">{formatDate(a.published_at)}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#0B1D3A]">{a.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
