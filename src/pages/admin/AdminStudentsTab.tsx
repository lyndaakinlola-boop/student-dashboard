import React, { useEffect, useState } from 'react';
import { Check, Edit3, Search, X } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import {
  adminUpdateStudentRecord,
  getAcademicSessions,
  getAllStudents,
  getDepartments,
  getProgrammes,
  reviewStudentRegistration,
} from '../../lib/api';
import type {
  AcademicSession,
  ApprovalStatus,
  Department,
  Programme,
  StudentRecord,
} from '../../types/portal';

export const AdminStudentsTab: React.FC = () => {
  const { session } = usePortal();
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<StudentRecord | null>(null);

  const load = async () => {
    const [st, d, p, s] = await Promise.all([
      getAllStudents(),
      getDepartments(),
      getProgrammes(),
      getAcademicSessions(),
    ]);
    setStudents(st);
    setDepartments(d);
    setProgrammes(p);
    setSessions(s);
  };

  useEffect(() => {
    load();
  }, []);

  const deptMap = new Map(departments.map((d) => [d.id, d]));
  const progMap = new Map(programmes.map((p) => [p.id, p]));

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.full_name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.student_number || '').toLowerCase().includes(q)
    );
  });

  const handleReview = async (studentId: string, status: ApprovalStatus) => {
    try {
      await reviewStudentRegistration(session, studentId, status);
      await load();
      showToast(`Student status updated to ${status}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await adminUpdateStudentRecord(session, editing.id, {
        full_name: editing.full_name,
        student_number: editing.student_number,
        department_id: editing.department_id,
        programme_id: editing.programme_id,
        academic_level: editing.academic_level,
        current_session_id: editing.current_session_id,
      });
      setEditing(null);
      await load();
      showToast('Student academic record updated and logged.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update record.', 'error');
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">
              Student Accounts &amp; Approvals
            </h1>
            <p className="mt-1 text-xs text-[#202B3C]/70">
              Approve new student registrations, assign Student IDs, and manage official academic
              records.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, ID..."
              className="w-full rounded-md border border-slate-300 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            No student records found yet.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-bold uppercase text-[#174A8B]">
                  <th className="py-2.5 pr-3">Student</th>
                  <th className="py-2.5 pr-3">Student ID</th>
                  <th className="py-2.5 pr-3">Dept / Programme</th>
                  <th className="py-2.5 pr-3">Level</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-3">
                      <p className="font-bold text-[#0B1D3A]">{s.full_name}</p>
                      <p className="text-slate-500">{s.email}</p>
                    </td>
                    <td className="py-3 pr-3 font-mono font-semibold">
                      {s.student_number || 'Unassigned'}
                    </td>
                    <td className="py-3 pr-3">
                      <p>{deptMap.get(s.department_id || '')?.name || '—'}</p>
                      <p className="text-[#174A8B]">
                        {progMap.get(s.programme_id || '')?.name || '—'}
                      </p>
                    </td>
                    <td className="py-3 pr-3 font-semibold">{s.academic_level}L</td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={s.approval_status} />
                    </td>
                    <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                      {s.approval_status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleReview(s.id, 'approved')}
                          className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 font-semibold text-white hover:bg-emerald-800"
                        >
                          <Check className="h-3 w-3" />
                          <span>Approve</span>
                        </button>
                      )}
                      {s.approval_status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleReview(s.id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700"
                        >
                          <X className="h-3 w-3" />
                          <span>Reject</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditing(s)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold text-[#0B1D3A] hover:border-[#174A8B]"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">
              Edit Official Student Record
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={editing.full_name}
                  onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Student ID</label>
                <input
                  type="text"
                  value={editing.student_number || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, student_number: e.target.value || null })
                  }
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Department</label>
                <select
                  value={editing.department_id || ''}
                  onChange={(e) => setEditing({ ...editing, department_id: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Programme</label>
                <select
                  value={editing.programme_id || ''}
                  onChange={(e) => setEditing({ ...editing, programme_id: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                >
                  {programmes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Academic Level</label>
                <select
                  value={editing.academic_level}
                  onChange={(e) =>
                    setEditing({ ...editing, academic_level: Number(e.target.value) })
                  }
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                >
                  {[100, 200, 300, 400, 500].map((l) => (
                    <option key={l} value={l}>
                      {l} Level
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Session</label>
                <select
                  value={editing.current_session_id || ''}
                  onChange={(e) => setEditing({ ...editing, current_session_id: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Official Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
