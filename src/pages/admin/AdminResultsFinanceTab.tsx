import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Plus, Upload } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import {
  adminVerifyPayment,
  deleteSchoolFee,
  getAcademicSessions,
  getAllPaymentsAdmin,
  getAllResultsAdmin,
  getAllStudents,
  getCourses,
  getFeeCategories,
  getSchoolFees,
  getSemesters,
  upsertSchoolFee,
  upsertStudentResult,
} from '../../lib/api';
import { formatDateTime, formatNaira } from '../../lib/format';
import type {
  AcademicSession,
  Course,
  FeeCategory,
  PaymentRecord,
  SchoolFee,
  Semester,
  StudentRecord,
  StudentResult,
} from '../../types/portal';

export const AdminResultsTab: React.FC = () => {
  const { session } = usePortal();
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);

  const [form, setForm] = useState({
    student_id: '',
    course_id: '',
    session_id: '',
    semester_id: '',
    ca_score: 25,
    exam_score: 50,
    status: 'draft' as 'draft' | 'published',
  });

  const load = async () => {
    const [st, crs, sess, sem, res] = await Promise.all([
      getAllStudents(),
      getCourses(),
      getAcademicSessions(),
      getSemesters(),
      getAllResultsAdmin(),
    ]);
    setStudents(st);
    setCourses(crs);
    setSessions(sess);
    setSemesters(sem);
    setResults(res);
    setForm((f) => ({
      ...f,
      student_id: f.student_id || st[0]?.id || '',
      course_id: f.course_id || crs[0]?.id || '',
      session_id: f.session_id || sess[0]?.id || '',
      semester_id: f.semester_id || sem[0]?.id || '',
    }));
  };

  useEffect(() => {
    load();
  }, []);

  const studentMap = new Map(students.map((s) => [s.id, s]));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertStudentResult(session, form);
      await load();
      showToast('Result saved and audit log recorded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save result.', 'error');
    }
  };

  const handlePublishToggle = async (r: StudentResult) => {
    try {
      await upsertStudentResult(session, {
        id: r.id,
        student_id: r.student_id,
        course_id: r.course_id,
        session_id: r.session_id,
        semester_id: r.semester_id,
        ca_score: r.ca_score,
        exam_score: r.exam_score,
        status: r.status === 'published' ? 'draft' : 'published',
      });
      await load();
      showToast(r.status === 'published' ? 'Result reverted to draft.' : 'Result published to student.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed.', 'error');
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean).slice(1);
    let count = 0;
    for (const line of lines) {
      const [email, courseCode, ca, exam] = line.split(',').map((x) => x.trim());
      const stu = students.find((s) => s.email.toLowerCase() === email?.toLowerCase());
      const crs = courses.find((c) => c.code.toUpperCase() === courseCode?.toUpperCase());
      if (stu && crs && form.session_id && form.semester_id) {
        await upsertStudentResult(session, {
          student_id: stu.id,
          course_id: crs.id,
          session_id: form.session_id,
          semester_id: form.semester_id,
          ca_score: Number(ca || 0),
          exam_score: Number(exam || 0),
          status: 'draft',
        });
        count++;
      }
    }
    await load();
    showToast(`Imported ${count} draft result rows from CSV.`);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">Results Management</h1>
            <p className="mt-1 text-xs text-[#202B3C]/70">
              Add manual scores or import CSV (<code>email,course_code,ca,exam</code>), then publish
              approved results.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-[#F5F7FB] px-3.5 py-2 text-xs font-semibold text-[#0B1D3A]">
            <Upload className="h-3.5 w-3.5 text-[#174A8B]" />
            <span>Upload Results CSV</span>
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
          </label>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 gap-3 rounded-lg bg-[#F5F7FB] p-4 text-xs sm:grid-cols-3">
          <select
            required
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">Select Student...</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name} ({s.student_number || s.email})
              </option>
            ))}
          </select>
          <select
            required
            value={form.course_id}
            onChange={(e) => setForm({ ...form, course_id: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.session_id}
              onChange={(e) => setForm({ ...form, session_id: e.target.value })}
              className="rounded border border-slate-300 bg-white px-2 py-2"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={form.semester_id}
              onChange={(e) => setForm({ ...form, semester_id: e.target.value })}
              className="rounded border border-slate-300 bg-white px-2 py-2"
            >
              {semesters.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <input
            type="number"
            min={0}
            max={40}
            value={form.ca_score}
            onChange={(e) => setForm({ ...form, ca_score: Number(e.target.value) })}
            placeholder="CA (0-40)"
            className="rounded border border-slate-300 bg-white px-3 py-2"
          />
          <input
            type="number"
            min={0}
            max={70}
            value={form.exam_score}
            onChange={(e) => setForm({ ...form, exam_score: Number(e.target.value) })}
            placeholder="Exam (0-70)"
            className="rounded border border-slate-300 bg-white px-3 py-2"
          />
          <div className="flex gap-2">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as 'draft' | 'published' })}
              className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-2"
            >
              <option value="draft">Save as Draft</option>
              <option value="published">Publish Immediately</option>
            </select>
            <button
              type="submit"
              disabled={!form.student_id}
              className="rounded bg-[#0B1D3A] px-4 py-2 font-semibold text-white hover:bg-[#174A8B] disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 font-bold uppercase text-[#174A8B]">
                <th className="py-2 pr-3">Student</th>
                <th className="py-2 pr-3">Course</th>
                <th className="py-2 pr-3 text-right">CA / Exam / Total</th>
                <th className="py-2 pr-3 text-center">Grade</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Publish Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-3 font-semibold">
                    {studentMap.get(r.student_id)?.full_name || r.student_id}
                  </td>
                  <td className="py-2.5 pr-3">{r.course?.code}</td>
                  <td className="py-2.5 pr-3 text-right">
                    {r.ca_score} + {r.exam_score} = <strong>{r.total_score}</strong>
                  </td>
                  <td className="py-2.5 pr-3 text-center font-bold">{r.grade}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handlePublishToggle(r)}
                      className="rounded border border-slate-300 px-2.5 py-1 font-semibold text-[#0B1D3A] hover:border-[#174A8B]"
                    >
                      {r.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const AdminFinanceTab: React.FC = () => {
  const { session } = usePortal();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<FeeCategory[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [fees, setFees] = useState<SchoolFee[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);

  const [newFee, setNewFee] = useState({
    title: '',
    category_id: '',
    session_id: '',
    academic_level: '',
    amount_ngn: 25000,
  });

  const load = async () => {
    const [cats, sess, f, pay, st] = await Promise.all([
      getFeeCategories(),
      getAcademicSessions(),
      getSchoolFees(),
      getAllPaymentsAdmin(),
      getAllStudents(),
    ]);
    setCategories(cats);
    setSessions(sess);
    setFees(f);
    setPayments(pay);
    setStudents(st);
    setNewFee((nf) => ({
      ...nf,
      category_id: nf.category_id || cats[0]?.id || '',
      session_id: nf.session_id || sess[0]?.id || '',
    }));
  };

  useEffect(() => {
    load();
  }, []);

  const studentMap = new Map(students.map((s) => [s.id, s]));

  const handleAddFee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertSchoolFee({
        title: newFee.title,
        category_id: newFee.category_id,
        session_id: newFee.session_id,
        academic_level: newFee.academic_level ? Number(newFee.academic_level) : null,
        amount_ngn: Number(newFee.amount_ngn),
      });
      setNewFee((f) => ({ ...f, title: '' }));
      await load();
      showToast('Fee item added.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save fee.', 'error');
    }
  };

  const handleExportCsv = () => {
    const header = 'Reference,Student,Description,AmountNGN,Gateway,Status,Date\n';
    const rows = payments
      .map((p) => {
        const stu = studentMap.get(p.student_id)?.full_name || p.student_id;
        return `"${p.reference}","${stu}","${p.description}",${p.amount_ngn},"${p.gateway}","${p.status}","${p.created_at}"`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cjmrc-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Fee Schedule Management */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">
          School Fees &amp; Payment Verification
        </h1>
        <form onSubmit={handleAddFee} className="grid grid-cols-1 gap-2.5 rounded-lg bg-[#F5F7FB] p-4 text-xs sm:grid-cols-5">
          <input
            type="text"
            required
            placeholder="Fee Title"
            value={newFee.title}
            onChange={(e) => setNewFee({ ...newFee, title: e.target.value })}
            className="sm:col-span-2 rounded border border-slate-300 bg-white px-3 py-2"
          />
          <select
            value={newFee.category_id}
            onChange={(e) => setNewFee({ ...newFee, category_id: e.target.value })}
            className="rounded border border-slate-300 bg-white px-2.5 py-2"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            type="number"
            required
            min={0}
            value={newFee.amount_ngn}
            onChange={(e) => setNewFee({ ...newFee, amount_ngn: Number(e.target.value) })}
            placeholder="Amount NGN"
            className="rounded border border-slate-300 bg-white px-3 py-2"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded bg-[#0B1D3A] px-3 py-2 font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5 text-[#C9A85C]" />
            Add Fee
          </button>
        </form>

        <div className="divide-y divide-slate-100 text-xs">
          {fees.map((f) => (
            <div key={f.id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="font-semibold text-[#0B1D3A]">{f.title}</p>
                <p className="text-slate-500">
                  {sessions.find((s) => s.id === f.session_id)?.name} •{' '}
                  {f.academic_level ? `${f.academic_level}L` : 'All Levels'}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-[#0B1D3A]">{formatNaira(f.amount_ngn)}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteSchoolFee(f.id);
                    await load();
                  }}
                  className="text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payments Verification & Export */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">
            Student Payments &amp; Financial Report
          </h2>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white"
          >
            <Download className="h-3.5 w-3.5 text-[#C9A85C]" />
            Download CSV Report
          </button>
        </div>

        {payments.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">No payments submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-bold uppercase text-[#174A8B]">
                  <th className="py-2 pr-3">Reference</th>
                  <th className="py-2 pr-3">Student</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Bursary Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-3 font-mono font-bold">{p.reference}</td>
                    <td className="py-2.5 pr-3">
                      {studentMap.get(p.student_id)?.full_name || p.student_id}
                    </td>
                    <td className="py-2.5 pr-3 font-bold">{formatNaira(p.amount_ngn)}</td>
                    <td className="py-2.5 pr-3">{formatDateTime(p.created_at)}</td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="py-2.5 text-right space-x-1.5">
                      {p.status !== 'verified' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminVerifyPayment(session, p.id, 'verified');
                            await load();
                            showToast(`Payment ${p.reference} verified & receipt generated.`);
                          }}
                          className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Verify
                        </button>
                      )}
                      {p.status !== 'failed' && p.status !== 'verified' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminVerifyPayment(session, p.id, 'failed');
                            await load();
                          }}
                          className="rounded bg-red-600 px-2.5 py-1 font-semibold text-white"
                        >
                          Mark Failed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
