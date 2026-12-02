import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, Plus, Printer, Trash2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  dropCourse,
  getAcademicSessions,
  getCourses,
  getOwnRegistrations,
  getProgrammes,
  getRegistrationPeriods,
  getSemesters,
  registerCourse,
} from '../../lib/api';
import { formatDate } from '../../lib/format';
import type {
  AcademicSession,
  Course,
  CourseRegistration,
  Programme,
  RegistrationPeriod,
  Semester,
  StudentRecord,
} from '../../types/portal';

interface OutletCtx {
  student: StudentRecord | null;
}

export const StudentCoursesPage: React.FC<{ mode: 'register' | 'my-courses' }> = ({ mode }) => {
  const { student } = useOutletContext<OutletCtx>();
  const { showToast } = useToast();

  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [periods, setPeriods] = useState<RegistrationPeriod[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [registrations, setRegistrations] = useState<CourseRegistration[]>([]);

  const [sessionId, setSessionId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = async () => {
    if (!student) return;
    const [sess, sem, per, crs, progs, regs] = await Promise.all([
      getAcademicSessions(),
      getSemesters(),
      getRegistrationPeriods(),
      getCourses(),
      getProgrammes(),
      getOwnRegistrations(student.id),
    ]);
    setSessions(sess);
    setSemesters(sem);
    setPeriods(per);
    setCourses(crs);
    setProgrammes(progs);
    setRegistrations(regs);

    if (!sessionId) {
      const curSess = sess.find((s) => s.id === student.current_session_id) || sess.find((s) => s.is_current) || sess[0];
      if (curSess) {
        setSessionId(curSess.id);
        const curSem = sem.find((x) => x.session_id === curSess.id && x.is_current) || sem.find((x) => x.session_id === curSess.id);
        if (curSem) setSemesterId(curSem.id);
      }
    }
  };

  useEffect(() => {
    loadAll();
  }, [student?.id]);

  if (!student) return null;

  const activeSemesters = semesters.filter((s) => s.session_id === sessionId);
  const currentSemester = semesters.find((s) => s.id === semesterId);
  const currentSession = sessions.find((s) => s.id === sessionId);
  const period = periods.find((p) => p.session_id === sessionId && p.semester_id === semesterId);
  const prog = programmes.find((p) => p.id === student.programme_id);

  const semRegistrations = registrations.filter(
    (r) => r.session_id === sessionId && r.semester_id === semesterId
  );
  const totalRegisteredUnits = semRegistrations.reduce(
    (sum, r) => sum + (r.course?.units ?? 0),
    0
  );

  const eligibleCourses = courses.filter((c) => {
    if (!c.is_available) return false;
    if (currentSemester && c.semester_name !== currentSemester.name) return false;
    if (c.academic_level !== student.academic_level) return false;
    if (c.programme_id && c.programme_id !== student.programme_id) return false;
    if (!c.programme_id && c.department_id !== student.department_id) return false;
    return true;
  });

  const periodOpen =
    Boolean(period?.is_open) &&
    period !== undefined &&
    Date.now() >= new Date(period.opens_at).getTime() &&
    Date.now() <= new Date(period.closes_at).getTime();

  const handleRegister = async (course: Course) => {
    setBusyId(course.id);
    try {
      await registerCourse(student.id, course.id, sessionId, semesterId);
      await loadAll();
      showToast(`Registered ${course.code} (${course.units} units).`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to register course.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDrop = async (regId: string, code?: string) => {
    setBusyId(regId);
    try {
      await dropCourse(student.id, regId);
      await loadAll();
      showToast(`Removed ${code || 'course'} from registration.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to drop course.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header & Session Selectors */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">
              {mode === 'register' ? 'Course Registration' : 'My Registered Courses'}
            </h1>
            <p className="mt-1 text-xs text-[#202B3C]/70">
              {prog?.name || 'Your Programme'} • {student.academic_level} Level
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <select
              value={sessionId}
              onChange={(e) => {
                setSessionId(e.target.value);
                const firstSem = semesters.find((s) => s.session_id === e.target.value);
                if (firstSem) setSemesterId(firstSem.id);
              }}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} Session
                </option>
              ))}
            </select>
            <select
              value={semesterId}
              onChange={(e) => setSemesterId(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              {activeSemesters.map((s) => (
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
              <span>Print Course Form</span>
            </button>
          </div>
        </div>

        {/* Unit Limit & Registration Window Status */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-3.5 text-xs">
            <span className="text-slate-500">Registration Window</span>
            <p className="mt-0.5 font-bold text-[#0B1D3A]">
              {periodOpen ? 'OPEN' : 'CLOSED'}
            </p>
            {period && (
              <p className="text-[11px] text-slate-500">
                Closes {formatDate(period.closes_at)}
              </p>
            )}
          </div>
          <div className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-3.5 text-xs">
            <span className="text-slate-500">Total Registered Units</span>
            <p className="mt-0.5 font-bold text-[#0B1D3A]">
              {totalRegisteredUnits} / {period?.max_units ?? 24} Units
            </p>
            <p className="text-[11px] text-slate-500">
              Minimum required: {period?.min_units ?? 12} Units
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-3.5 text-xs">
            <span className="text-slate-500">Registered Courses</span>
            <p className="mt-0.5 font-bold text-[#0B1D3A]">{semRegistrations.length} Courses</p>
            <p className="text-[11px] text-slate-500">{currentSemester?.name}</p>
          </div>
        </div>
      </div>

      {/* Printable Course Registration Form */}
      <div className="print-area rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">
              Course Registration Form
            </h2>
            <p className="text-xs text-[#202B3C]/75">
              {student.full_name} ({student.student_number || 'Pending ID'}) •{' '}
              {currentSession?.name} • {currentSemester?.name}
            </p>
          </div>
          <span className="rounded bg-[#0B1D3A] px-3 py-1 text-xs font-bold text-[#C9A85C]">
            {totalRegisteredUnits} Credit Units
          </span>
        </div>

        {semRegistrations.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            You have not registered any courses for this semester yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-[#174A8B]">
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 pr-4">Course Title</th>
                  <th className="py-2.5 pr-4">Type</th>
                  <th className="py-2.5 pr-4 text-right">Units</th>
                  <th className="no-print py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {semRegistrations.map((reg) => (
                  <tr key={reg.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-[#0B1D3A]">
                      {reg.course?.code}
                    </td>
                    <td className="py-3 pr-4 font-medium">{reg.course?.title}</td>
                    <td className="py-3 pr-4 text-xs">
                      {reg.course?.is_elective ? 'Elective' : 'Core'}
                    </td>
                    <td className="py-3 pr-4 text-right font-bold">{reg.course?.units}</td>
                    <td className="no-print py-3 text-right">
                      <button
                        type="button"
                        disabled={!periodOpen || busyId === reg.id}
                        onClick={() => handleDrop(reg.id, reg.course?.code)}
                        className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Eligible Courses Table (Registration Mode) */}
      {mode === 'register' && (
        <div className="no-print rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">
            Eligible Courses ({currentSemester?.name})
          </h2>
          <p className="mt-1 text-xs text-[#202B3C]/70">
            Only available courses matching your programme, department, level ({student.academic_level}L),
            and semester are shown.
          </p>

          {eligibleCourses.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No eligible courses found for this semester. Contact Academic Administration if needed.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-[#174A8B]">
                    <th className="py-2.5 pr-4">Code</th>
                    <th className="py-2.5 pr-4">Title</th>
                    <th className="py-2.5 pr-4 text-right">Units</th>
                    <th className="py-2.5 text-right">Status / Register</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {eligibleCourses.map((c) => {
                    const isReg = semRegistrations.some((r) => r.course_id === c.id);
                    return (
                      <tr key={c.id}>
                        <td className="py-3 pr-4 font-mono text-xs font-bold text-[#0B1D3A]">
                          {c.code}
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-[#0B1D3A]">{c.title}</p>
                          <p className="text-xs text-[#202B3C]/70">{c.description}</p>
                        </td>
                        <td className="py-3 pr-4 text-right font-bold">{c.units}</td>
                        <td className="py-3 text-right">
                          {isReg ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Registered
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!periodOpen || student.approval_status !== 'approved' || busyId === c.id}
                              onClick={() => handleRegister(c)}
                              className="inline-flex items-center gap-1 rounded-md bg-[#0B1D3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#174A8B] disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5 text-[#C9A85C]" />
                              <span>{busyId === c.id ? 'Adding...' : 'Register'}</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
