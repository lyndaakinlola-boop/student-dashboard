import React, { useEffect, useState } from 'react';
import { Award, BookOpen, Compass, HeartHandshake, Shield, Users } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getDepartments, getLeadershipPositions, getStudentLeaders } from '../lib/api';
import type { Department, LeadershipPosition, StudentLeader } from '../types/portal';

export const LeadershipPage: React.FC = () => {
  const { settings } = usePortal();
  const [positions, setPositions] = useState<LeadershipPosition[]>([]);
  const [leaders, setLeaders] = useState<StudentLeader[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'executive' | 'departmental' | 'class'>('all');
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    Promise.all([getLeadershipPositions(), getStudentLeaders(false), getDepartments()]).then(
      ([pos, ldr, dept]) => {
        setPositions(pos);
        setLeaders(ldr);
        setDepartments(dept);
      }
    );
  }, []);

  const posMap = new Map(positions.map((p) => [p.id, p]));
  const deptMap = new Map(departments.map((d) => [d.id, d]));

  const visibleLeaders = leaders.filter((l) => {
    if (!showArchived && l.is_archived) return false;
    if (showArchived && !l.is_archived) return false;
    const pos = posMap.get(l.position_id);
    if (categoryFilter !== 'all' && pos?.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="animate-fade-in bg-[#F5F7FB]">
      <section className="bg-[#0B1D3A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A85C]">
            Student Governance &amp; Representation
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">
            STUDENT LEADERSHIP &amp; STUDENTS&apos; UNION
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/80 sm:text-base">
            {settings.union_about}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        {/* About the Students' Union */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <Compass className="h-6 w-6 text-[#174A8B]" />
            <h2 className="mt-3 font-serif text-xl font-bold text-[#0B1D3A]">Union Mission</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#202B3C]/80">
              {settings.union_mission}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <Award className="h-6 w-6 text-[#174A8B]" />
            <h2 className="mt-3 font-serif text-xl font-bold text-[#0B1D3A]">Union Vision</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#202B3C]/80">
              {settings.union_vision}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <HeartHandshake className="h-6 w-6 text-[#174A8B]" />
            <h2 className="mt-3 font-serif text-xl font-bold text-[#0B1D3A]">
              Representation &amp; Welfare
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#202B3C]/80">
              Championing student welfare, constructive institutional dialogue, and inclusive
              student support services.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <BookOpen className="h-6 w-6 text-[#174A8B]" />
            <h2 className="mt-3 font-serif text-xl font-bold text-[#0B1D3A]">
              Academic Support &amp; Initiatives
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#202B3C]/80">
              Organising peer academic tutorials, orientation programmes, and student-led
              development activities.
            </p>
          </div>
        </section>

        {/* Controls */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Representatives' },
                { key: 'executive', label: 'Executive Council' },
                { key: 'departmental', label: 'Departmental Reps' },
                { key: 'class', label: 'Class Reps' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategoryFilter(tab.key as typeof categoryFilter)}
                  className={`rounded-md px-4 py-2 text-xs font-bold transition ${
                    categoryFilter === tab.key
                      ? 'bg-[#0B1D3A] text-[#C9A85C]'
                      : 'border border-slate-200 bg-white text-[#202B3C] hover:border-[#174A8B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowArchived((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1D3A] hover:border-[#174A8B]"
            >
              <Shield className="h-3.5 w-3.5 text-[#174A8B]" />
              <span>{showArchived ? 'Viewing Past / Archived Tenure' : 'View Archived Past Leaders'}</span>
            </button>
          </div>

          {visibleLeaders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-[#202B3C]/70">
              <Users className="mx-auto h-8 w-8 text-[#174A8B]/60" />
              <p className="mt-2">
                {showArchived
                  ? 'No archived former leaders have been recorded yet.'
                  : 'No student leadership profiles match this category.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleLeaders.map((leader) => {
                const pos = posMap.get(leader.position_id);
                const dept = leader.department_id ? deptMap.get(leader.department_id) : undefined;
                return (
                  <article
                    key={leader.id}
                    className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-center gap-4 border-b border-slate-100 bg-[#0B1D3A] p-5 text-white">
                      {leader.photo_url ? (
                        <img
                          src={leader.photo_url}
                          alt={leader.full_name}
                          className="h-16 w-16 shrink-0 rounded-full border-2 border-[#C9A85C] object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#C9A85C]/70 bg-[#174A8B] font-serif text-xl font-bold text-[#C9A85C]">
                          JMI
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="inline-block rounded bg-[#C9A85C]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C9A85C]">
                          {pos?.title || 'Student Representative'}
                        </span>
                        <h3 className="mt-1 truncate font-serif text-xl font-bold text-white">
                          {leader.full_name}
                        </h3>
                        <p className="text-xs text-white/75">{leader.session_tenure}</p>
                      </div>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-[#174A8B]">
                        {dept && (
                          <span className="rounded bg-[#F5F7FB] px-2.5 py-1">{dept.name}</span>
                        )}
                        {leader.academic_level && (
                          <span className="rounded bg-[#F5F7FB] px-2.5 py-1">
                            {leader.academic_level} Level
                          </span>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed text-[#202B3C]/80">
                        {leader.biography}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
