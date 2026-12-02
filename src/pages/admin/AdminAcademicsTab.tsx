import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  deleteCourse,
  getAcademicSessions,
  getCourses,
  getDepartments,
  getProgrammes,
  getRegistrationPeriods,
  getSemesters,
  upsertAcademicSession,
  upsertCourse,
  upsertDepartment,
  upsertProgramme,
  upsertRegistrationPeriod,
} from '../../lib/api';
import type {
  AcademicSession,
  Course,
  Department,
  Programme,
  RegistrationPeriod,
  Semester,
} from '../../types/portal';

export const AdminAcademicsTab: React.FC = () => {
  const { showToast } = useToast();
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [periods, setPeriods] = useState<RegistrationPeriod[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  const [newSess, setNewSess] = useState({ name: '', is_current: false });
  const [newDept, setNewDept] = useState({ code: '', name: '', description: '' });
  const [newProg, setNewProg] = useState({ department_id: '', code: '', name: '', duration_years: 4 });
  const [newCourse, setNewCourse] = useState({
    code: '',
    title: '',
    description: '',
    units: 3,
    department_id: '',
    programme_id: '',
    academic_level: 100,
    semester_name: 'First Semester' as 'First Semester' | 'Second Semester',
  });

  const [regForm, setRegForm] = useState({
    session_id: '',
    semester_id: '',
    min_units: 12,
    max_units: 24,
    is_open: true,
    closes_at: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
  });

  const load = async () => {
    const [s, sem, per, d, p, c] = await Promise.all([
      getAcademicSessions(),
      getSemesters(),
      getRegistrationPeriods(),
      getDepartments(),
      getProgrammes(),
      getCourses(),
    ]);
    setSessions(s);
    setSemesters(sem);
    setPeriods(per);
    setDepartments(d);
    setProgrammes(p);
    setCourses(c);

    if (!newProg.department_id && d[0]) setNewProg((x) => ({ ...x, department_id: d[0].id }));
    if (!newCourse.department_id && d[0]) setNewCourse((x) => ({ ...x, department_id: d[0].id }));
    if (!regForm.session_id && s[0]) {
      const firstSem = sem.find((x) => x.session_id === s[0].id);
      setRegForm((r) => ({ ...r, session_id: s[0].id, semester_id: firstSem?.id || '' }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertAcademicSession(newSess);
      setNewSess({ name: '', is_current: false });
      await load();
      showToast('Academic session saved.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed.', 'error');
    }
  };

  const handleSaveRegPeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertRegistrationPeriod({
        session_id: regForm.session_id,
        semester_id: regForm.semester_id,
        title: 'Semester Course Registration Window',
        opens_at: new Date(Date.now() - 86400000).toISOString(),
        closes_at: new Date(`${regForm.closes_at}T23:59:59`).toISOString(),
        min_units: Number(regForm.min_units),
        max_units: Number(regForm.max_units),
        is_open: regForm.is_open,
      });
      await load();
      showToast('Course registration window updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed.', 'error');
    }
  };

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertDepartment(newDept);
      setNewDept({ code: '', name: '', description: '' });
      await load();
      showToast('Department saved.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed.', 'error');
    }
  };

  const handleAddProg = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertProgramme(newProg);
      setNewProg((p) => ({ ...p, code: '', name: '' }));
      await load();
      showToast('Programme saved.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed.', 'error');
    }
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertCourse({
        ...newCourse,
        programme_id: newCourse.programme_id || null,
      });
      setNewCourse((c) => ({ ...c, code: '', title: '', description: '' }));
      await load();
      showToast('Course saved to catalogue.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed.', 'error');
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Sessions & Registration Window */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleAddSession} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#0B1D3A]">Academic Sessions</h2>
          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder="e.g. 2027/2028"
              value={newSess.name}
              onChange={(e) => setNewSess({ ...newSess, name: e.target.value })}
              className="flex-1 rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={newSess.is_current}
                onChange={(e) => setNewSess({ ...newSess, is_current: e.target.checked })}
              />
              Current
            </label>
            <button type="submit" className="rounded bg-[#0B1D3A] px-3.5 py-2 text-xs font-semibold text-white">
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {sessions.map((s) => (
              <span
                key={s.id}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  s.is_current ? 'bg-[#0B1D3A] text-[#C9A85C]' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {s.name} {s.is_current ? '(Current)' : ''}
              </span>
            ))}
          </div>
        </form>

        <form onSubmit={handleSaveRegPeriod} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#0B1D3A]">Course Registration Period &amp; Unit Limits</h2>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <select
              value={regForm.session_id}
              onChange={(e) => setRegForm({ ...regForm, session_id: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-2"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={regForm.semester_id}
              onChange={(e) => setRegForm({ ...regForm, semester_id: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-2"
            >
              {semesters.filter((s) => s.session_id === regForm.session_id).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              value={regForm.min_units}
              onChange={(e) => setRegForm({ ...regForm, min_units: Number(e.target.value) })}
              placeholder="Min units"
              className="rounded border border-slate-300 px-2.5 py-2"
            />
            <input
              type="number"
              min={1}
              value={regForm.max_units}
              onChange={(e) => setRegForm({ ...regForm, max_units: Number(e.target.value) })}
              placeholder="Max units"
              className="rounded border border-slate-300 px-2.5 py-2"
            />
            <input
              type="date"
              value={regForm.closes_at}
              onChange={(e) => setRegForm({ ...regForm, closes_at: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-2"
            />
            <label className="flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={regForm.is_open}
                onChange={(e) => setRegForm({ ...regForm, is_open: e.target.checked })}
              />
              Registration Open
            </label>
          </div>
          <button type="submit" className="rounded bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white">
            Save Registration Window ({periods.length} configured)
          </button>
        </form>
      </div>

      {/* Departments & Programmes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleAddDept} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#0B1D3A]">Departments ({departments.length})</h2>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <input
              type="text"
              required
              placeholder="Code (e.g. ENG)"
              value={newDept.code}
              onChange={(e) => setNewDept({ ...newDept, code: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-2"
            />
            <input
              type="text"
              required
              placeholder="Department Name"
              value={newDept.name}
              onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
              className="col-span-2 rounded border border-slate-300 px-2.5 py-2"
            />
          </div>
          <button type="submit" className="rounded bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white">
            Add Department
          </button>
        </form>

        <form onSubmit={handleAddProg} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#0B1D3A]">Programmes ({programmes.length})</h2>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <select
              value={newProg.department_id}
              onChange={(e) => setNewProg({ ...newProg, department_id: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-2"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.code}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Code (B.SC-ENG)"
              value={newProg.code}
              onChange={(e) => setNewProg({ ...newProg, code: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-2"
            />
            <input
              type="text"
              required
              placeholder="Programme Name"
              value={newProg.name}
              onChange={(e) => setNewProg({ ...newProg, name: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-2"
            />
          </div>
          <button type="submit" className="rounded bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white">
            Add Programme
          </button>
        </form>
      </div>

      {/* Add & Manage Courses */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">Manage Courses &amp; Units</h2>
        <form onSubmit={handleAddCourse} className="grid grid-cols-1 gap-3 rounded-lg bg-[#F5F7FB] p-4 text-xs sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Course Code (e.g. CSC205)"
            value={newCourse.code}
            onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          />
          <input
            type="text"
            required
            placeholder="Course Title"
            value={newCourse.title}
            onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
            className="sm:col-span-2 rounded border border-slate-300 bg-white px-3 py-2"
          />
          <input
            type="number"
            required
            min={1}
            max={12}
            value={newCourse.units}
            onChange={(e) => setNewCourse({ ...newCourse, units: Number(e.target.value) })}
            placeholder="Units"
            className="rounded border border-slate-300 bg-white px-3 py-2"
          />
          <select
            value={newCourse.department_id}
            onChange={(e) => setNewCourse({ ...newCourse, department_id: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <select
            value={newCourse.programme_id}
            onChange={(e) => setNewCourse({ ...newCourse, programme_id: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">All Dept Programmes</option>
            {programmes.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={newCourse.academic_level}
            onChange={(e) => setNewCourse({ ...newCourse, academic_level: Number(e.target.value) })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            {[100, 200, 300, 400, 500].map((l) => (
              <option key={l} value={l}>{l} Level</option>
            ))}
          </select>
          <select
            value={newCourse.semester_name}
            onChange={(e) =>
              setNewCourse({
                ...newCourse,
                semester_name: e.target.value as 'First Semester' | 'Second Semester',
              })
            }
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            <option value="First Semester">First Semester</option>
            <option value="Second Semester">Second Semester</option>
          </select>
          <input
            type="text"
            placeholder="Course Description"
            value={newCourse.description}
            onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
            className="sm:col-span-3 rounded border border-slate-300 bg-white px-3 py-2"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded bg-[#0B1D3A] px-4 py-2 font-semibold text-white hover:bg-[#174A8B]"
          >
            <Plus className="h-3.5 w-3.5 text-[#C9A85C]" />
            Add Course
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 font-bold uppercase text-[#174A8B]">
                <th className="py-2 pr-3">Code</th>
                <th className="py-2 pr-3">Title</th>
                <th className="py-2 pr-3">Level</th>
                <th className="py-2 pr-3">Semester</th>
                <th className="py-2 pr-3 text-right">Units</th>
                <th className="py-2 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-3 font-mono font-bold">{c.code}</td>
                  <td className="py-2.5 pr-3 font-medium">{c.title}</td>
                  <td className="py-2.5 pr-3">{c.academic_level}L</td>
                  <td className="py-2.5 pr-3">{c.semester_name}</td>
                  <td className="py-2.5 pr-3 text-right font-bold">{c.units}</td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCourse(c.id);
                        await load();
                        showToast(`Deleted ${c.code}`);
                      }}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="inline h-3.5 w-3.5" />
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
