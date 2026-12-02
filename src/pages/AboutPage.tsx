import React, { useEffect, useState } from 'react';
import { Award, Building2, CheckCircle2, Compass, Eye, Mail, MapPin, Phone, Users } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getDepartments, getLeadershipPositions, getProgrammes, getStudentLeaders } from '../lib/api';
import type { Department, LeadershipPosition, Programme, StudentLeader } from '../types/portal';

export const AboutPage: React.FC = () => {
  const { settings } = usePortal();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [positions, setPositions] = useState<LeadershipPosition[]>([]);
  const [leaders, setLeaders] = useState<StudentLeader[]>([]);

  useEffect(() => {
    Promise.all([
      getDepartments(),
      getProgrammes(),
      getLeadershipPositions(),
      getStudentLeaders(false),
    ]).then(([d, p, pos, ldr]) => {
      setDepartments(d);
      setProgrammes(p);
      setPositions(pos);
      setLeaders(ldr.filter((l) => !l.is_archived).slice(0, 3));
    });
  }, []);

  const deptMap = new Map(departments.map((d) => [d.id, d]));
  const posMap = new Map(positions.map((p) => [p.id, p]));

  return (
    <div className="animate-fade-in bg-[#F5F7FB]">
      <section className="bg-[#0B1D3A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A85C]">
            Institutional Profile
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">
            About {settings.institution_name}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-white/80">
            {settings.about_intro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        {/* History & Background */}
        <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9">
          <h2 className="font-serif text-3xl font-bold text-[#0B1D3A]">History &amp; Background</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#202B3C]/80 sm:text-base">
            {settings.about_history}
          </p>
        </div>

        {/* Mission, Vision & Core Values */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-xs">
            <Compass className="h-7 w-7 text-[#174A8B]" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-[#0B1D3A]">Mission</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#202B3C]/80">
              {settings.mission_statement}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-xs">
            <Eye className="h-7 w-7 text-[#174A8B]" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-[#0B1D3A]">Vision</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#202B3C]/80">
              {settings.vision_statement}
            </p>
          </div>
          <div className="rounded-xl border border-[#C9A85C]/35 bg-[#0B1D3A] p-7 text-white shadow-xs">
            <Award className="h-7 w-7 text-[#C9A85C]" />
            <h3 className="mt-4 font-serif text-2xl font-bold">Core Values</h3>
            <ul className="mt-3 space-y-2">
              {settings.core_values.map((val) => (
                <li key={val} className="flex items-center gap-2 text-sm text-white/85">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C9A85C]" />
                  <span>{val}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Academic Programmes */}
        <div>
          <h2 className="font-serif text-3xl font-bold text-[#0B1D3A]">Academic Programmes</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {programmes.map((prog) => (
              <div key={prog.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#174A8B]">
                  {prog.code}
                </span>
                <h3 className="mt-1 font-serif text-xl font-bold text-[#0B1D3A]">{prog.name}</h3>
                <p className="mt-1 text-xs text-[#202B3C]/65">
                  <Building2 className="mr-1 inline h-3.5 w-3.5" />
                  {deptMap.get(prog.department_id)?.name}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#202B3C]/80">
                  {prog.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Institutional & Student Leadership Placeholder */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-7 shadow-xs">
            <div className="flex items-center gap-2 text-[#174A8B]">
              <Users className="h-5 w-5" />
              <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">
                Institutional &amp; Student Governance
              </h2>
            </div>
            <p className="mt-2 text-sm text-[#202B3C]/75">
              Official institutional leadership and Students&apos; Union executives are managed via
              the Administrator Dashboard. Current placeholder entries:
            </p>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {leaders.map((l) => (
                <div key={l.id} className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-3.5">
                  <p className="text-xs font-bold text-[#174A8B]">
                    {posMap.get(l.position_id)?.title}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B1D3A]">{l.full_name}</p>
                  <p className="mt-0.5 text-[11px] text-[#202B3C]/65">{l.session_tenure}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-7 shadow-xs space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">Contact Information</h2>
            <div className="space-y-3 text-sm text-[#202B3C]/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#174A8B]" />
                <span>{settings.institution_address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#174A8B]" />
                <span>{settings.official_phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#174A8B]" />
                <span className="break-all">{settings.official_email}</span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
