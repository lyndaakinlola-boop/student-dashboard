import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calendar, CreditCard, Search } from 'lucide-react';
import {
  getAcademicSessions,
  getCourses,
  getDepartments,
  getFeeCategories,
  getProgrammes,
  getSchoolFees,
  getSemesters,
} from '../lib/api';
import { formatDate, formatNaira } from '../lib/format';
import type {
  AcademicSession,
  Course,
  Department,
  FeeCategory,
  Programme,
  SchoolFee,
  Semester,
} from '../types/portal';

export const CoursesPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [feeCategories, setFeeCategories] = useState<FeeCategory[]>([]);
  const [fees, setFees] = useState<SchoolFee[]>([]);
  const [loading, setLoading] = useState(true);

  const [deptFilter, setDeptFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      getDepartments(),
      getProgrammes(),
      getCourses(),
      getAcademicSessions(),
      getSemesters(),
      getFeeCategories(),
      getSchoolFees(),
    ])
      .then(([d, p, c, s, sem, fc, f]) => {
        setDepartments(d);
        setProgrammes(p);
        setCourses(c);
        setSessions(s);
        setSemesters(sem);
        setFeeCategories(fc);
        setFees(f);
      })
      .finally(() => setLoading(false));
  }, []);

  const deptMap = new Map(departments.map((d) => [d.id, d]));
  const progMap = new Map(programmes.map((p) => [p.id, p]));
  const catMap = new Map(feeCategories.map((c) => [c.id, c]));
  const sessMap = new Map(sessions.map((s) => [s.id, s]));

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (deptFilter !== 'all' && c.department_id !== deptFilter) return false;
      if (levelFilter !== 'all' && String(c.academic_level) !== levelFilter) return false;
      if (semesterFilter !== 'all' && c.semester_name !== semesterFilter) return false;
      if (
        q &&
        !c.code.toLowerCase().includes(q) &&
        !c.title.toLowerCase().includes(q) &&
        !c.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [courses, deptFilter, levelFilter, semesterFilter, search]);

  const totalDisplayedUnits = filteredCourses.reduce((sum, c) => sum + c.units, 0);
  const currentSession = sessions.find((s) => s.is_current) || sessions[0];
  const currentSemester = semesters.find((s) => s.is_current) || semesters[0];
  const totalFeeBreakdown = fees.reduce((sum, f) => sum + f.amount_ngn, 0);

  return (
    <div className="animate-fade-in bg-[#F5F7FB]">
      <section className="bg-[#0B1D3A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A85C]">
            Academic Information &amp; Curriculum
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">
            Courses, Units &amp; School Fee Schedules
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/80 sm:text-base">
            Review official course codes, credit units, academic sessions, programme offerings, and
            fee breakdowns retrieved directly from the institutional database.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        {/* Session Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#174A8B]">
              <Calendar className="h-4 w-4" />
              Current Session &amp; Semester
            </p>
            <p className="mt-2 font-serif text-2xl font-bold text-[#0B1D3A]">
              {currentSession?.name || '—'}
            </p>
            <p className="text-xs text-[#202B3C]/70">{currentSemester?.name || '—'}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#174A8B]">
              <BookOpen className="h-4 w-4" />
              Displayed Courses &amp; Units
            </p>
            <p className="mt-2 font-serif text-2xl font-bold text-[#0B1D3A]">
              {filteredCourses.length} Courses
            </p>
            <p className="text-xs text-[#202B3C]/70">{totalDisplayedUnits} Total Credit Units</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#174A8B]">
              <CreditCard className="h-4 w-4" />
              Sample Schedule Total
            </p>
            <p className="mt-2 font-serif text-2xl font-bold text-[#0B1D3A]">
              {formatNaira(totalFeeBreakdown)}
            </p>
            <p className="text-xs text-[#202B3C]/70">Editable by Bursary / Finance Admin</p>
          </div>
        </div>

        {/* Course Catalogue Filter & Table */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">Course Catalogue</h2>
              <p className="text-xs text-[#202B3C]/70">
                Filter by department, academic level, semester, or course code.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search code or title..."
                  className="w-full rounded-md border border-slate-300 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs focus:border-[#174A8B] focus:outline-none"
                />
              </div>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#174A8B] focus:outline-none"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#174A8B] focus:outline-none"
              >
                <option value="all">All Levels</option>
                {[100, 200, 300, 400, 500].map((lvl) => (
                  <option key={lvl} value={String(lvl)}>
                    {lvl} Level
                  </option>
                ))}
              </select>
              <select
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#174A8B] focus:outline-none"
              >
                <option value="all">All Semesters</option>
                <option value="First Semester">First Semester</option>
                <option value="Second Semester">Second Semester</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading courses...</div>
          ) : filteredCourses.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No courses match your selected filters.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-[#174A8B]">
                    <th className="py-3 pr-4">Code</th>
                    <th className="py-3 pr-4">Course Title &amp; Description</th>
                    <th className="py-3 pr-4">Department / Programme</th>
                    <th className="py-3 pr-4">Level</th>
                    <th className="py-3 pr-4">Semester</th>
                    <th className="py-3 text-right">Units</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCourses.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F5F7FB]/70">
                      <td className="py-3.5 pr-4 font-mono text-xs font-bold text-[#0B1D3A]">
                        {c.code}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#0B1D3A]">{c.title}</p>
                        <p className="mt-0.5 text-xs text-[#202B3C]/70">{c.description}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#202B3C]/80">
                        <p className="font-medium">{deptMap.get(c.department_id)?.name}</p>
                        <p className="text-[#174A8B]">
                          {c.programme_id ? progMap.get(c.programme_id)?.name : 'All Programmes'}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-semibold">{c.academic_level}L</td>
                      <td className="py-3.5 pr-4 text-xs">{c.semester_name}</td>
                      <td className="py-3.5 text-right font-bold text-[#0B1D3A]">{c.units}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Fee Breakdown Schedule */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">
              School &amp; Programme Fee Breakdown
            </h2>
            <p className="mt-1 text-xs text-[#202B3C]/70">
              Fee items below are maintained by Finance Administration in the database.
            </p>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-[#174A8B]">
                  <th className="py-3 pr-4">Fee Description</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Session</th>
                  <th className="py-3 pr-4">Level / Scope</th>
                  <th className="py-3 pr-4">Due Date</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fees.map((f) => (
                  <tr key={f.id}>
                    <td className="py-3.5 pr-4 font-semibold text-[#0B1D3A]">{f.title}</td>
                    <td className="py-3.5 pr-4 text-xs">{catMap.get(f.category_id)?.name}</td>
                    <td className="py-3.5 pr-4 text-xs">{sessMap.get(f.session_id)?.name}</td>
                    <td className="py-3.5 pr-4 text-xs">
                      {f.academic_level ? `${f.academic_level} Level` : 'All Levels'}
                      {f.programme_id ? ` • ${progMap.get(f.programme_id)?.code}` : ''}
                    </td>
                    <td className="py-3.5 pr-4 text-xs">{formatDate(f.due_date)}</td>
                    <td className="py-3.5 text-right font-bold text-[#0B1D3A]">
                      {formatNaira(f.amount_ngn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
