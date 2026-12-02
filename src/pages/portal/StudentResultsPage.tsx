import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Award, Lock, Printer } from 'lucide-react';
import { getAcademicSessions, getOwnPublishedResults, getSemesters } from '../../lib/api';
import type { AcademicSession, Semester, StudentRecord, StudentResult } from '../../types/portal';

interface OutletCtx {
  student: StudentRecord | null;
}

export const StudentResultsPage: React.FC = () => {
  const { student } = useOutletContext<OutletCtx>();
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [sessionId, setSessionId] = useState('all');
  const [semesterId, setSemesterId] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student) return;
    Promise.all([
      getAcademicSessions(),
      getSemesters(),
      getOwnPublishedResults(student.id),
    ])
      .then(([sess, sem, res]) => {
        setSessions(sess);
        setSemesters(sem);
        setResults(res);
      })
      .finally(() => setLoading(false));
  }, [student?.id]);

  if (!student) return null;

  const filtered = results.filter((r) => {
    if (sessionId !== 'all' && r.session_id !== sessionId) return false;
    if (semesterId !== 'all' && r.semester_id !== semesterId) return false;
    return true;
  });

  const calcGpa = (rows: StudentResult[]) => {
    const units = rows.reduce((s, r) => s + (r.course?.units ?? 0), 0);
    if (!units) return '0.00';
    const pts = rows.reduce((s, r) => s + (r.course?.units ?? 0) * r.grade_point, 0);
    return (pts / units).toFixed(2);
  };

  const semesterGpa = calcGpa(filtered);
  const cumulativeGpa = calcGpa(results);
  const totalUnits = filtered.reduce((s, r) => s + (r.course?.units ?? 0), 0);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="no-print rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">
              Examination Results
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#202B3C]/70">
              <Lock className="h-3.5 w-3.5 text-[#174A8B]" />
              <span>Only results officially published by Academic Administration are displayed.</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <select
              value={sessionId}
              onChange={(e) => {
                setSessionId(e.target.value);
                setSemesterId('all');
              }}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="all">All Sessions</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={semesterId}
              onChange={(e) => setSemesterId(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="all">All Semesters</option>
              {semesters
                .filter((s) => sessionId === 'all' || s.session_id === sessionId)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#174A8B]"
            >
              <Printer className="h-3.5 w-3.5 text-[#C9A85C]" />
              <span>Print / Download PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Printable Official Result Sheet */}
      <div className="print-area rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#174A8B]">
              FREE JMI – CJMRC Student Portal
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">
              Academic Performance Statement
            </h2>
            <p className="mt-1 text-xs text-[#202B3C]/75">
              Student: <strong>{student.full_name}</strong> • ID:{' '}
              <strong>{student.student_number || 'Pending'}</strong> • Level:{' '}
              <strong>{student.academic_level}L</strong>
            </p>
          </div>

          <div className="flex gap-4">
            <div className="rounded-lg border border-slate-200 bg-[#F5F7FB] px-4 py-2 text-center">
              <p className="text-[10px] font-bold uppercase text-slate-500">Filtered GPA</p>
              <p className="font-serif text-2xl font-bold text-[#0B1D3A]">{semesterGpa}</p>
            </div>
            <div className="rounded-lg border border-[#C9A85C]/50 bg-[#0B1D3A] px-4 py-2 text-center text-white">
              <p className="text-[10px] font-bold uppercase text-[#C9A85C]">Cumulative GPA</p>
              <p className="font-serif text-2xl font-bold">{cumulativeGpa}</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading published results...</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            <Award className="mx-auto h-8 w-8 text-[#174A8B]/50" />
            <p className="mt-2">No published results found for the selected session/semester.</p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-[#174A8B]">
                  <th className="py-2.5 pr-3">Code</th>
                  <th className="py-2.5 pr-3">Course Title</th>
                  <th className="py-2.5 pr-3 text-right">Units</th>
                  <th className="py-2.5 pr-3 text-right">CA</th>
                  <th className="py-2.5 pr-3 text-right">Exam</th>
                  <th className="py-2.5 pr-3 text-right">Total</th>
                  <th className="py-2.5 pr-3 text-center">Grade</th>
                  <th className="py-2.5 pr-3 text-right">GP</th>
                  <th className="py-2.5">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-3 font-mono text-xs font-bold text-[#0B1D3A]">
                      {r.course?.code}
                    </td>
                    <td className="py-3 pr-3 font-medium">{r.course?.title}</td>
                    <td className="py-3 pr-3 text-right">{r.course?.units ?? 0}</td>
                    <td className="py-3 pr-3 text-right">{r.ca_score}</td>
                    <td className="py-3 pr-3 text-right">{r.exam_score}</td>
                    <td className="py-3 pr-3 text-right font-bold">{r.total_score}</td>
                    <td className="py-3 pr-3 text-center">
                      <span className="inline-block rounded bg-[#0B1D3A] px-2 py-0.5 text-xs font-bold text-[#C9A85C]">
                        {r.grade}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-right">{r.grade_point.toFixed(1)}</td>
                    <td className="py-3 text-xs text-slate-600">{r.remarks}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-[#F5F7FB] text-xs font-bold text-[#0B1D3A]">
                  <td colSpan={2} className="py-3 pr-3">
                    Summary ({filtered.length} Courses)
                  </td>
                  <td className="py-3 pr-3 text-right">{totalUnits} Units</td>
                  <td colSpan={6} className="py-3 text-right">
                    GPA: {semesterGpa} / 5.00
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
