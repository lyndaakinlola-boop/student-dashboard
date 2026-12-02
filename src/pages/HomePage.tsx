import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import {
  getAnnouncements,
  getCourses,
  getDepartments,
  getLeadershipPositions,
  getProgrammes,
  getStudentLeaders,
} from '../lib/api';
import { formatDate } from '../lib/format';
import type {
  Announcement,
  Course,
  Department,
  LeadershipPosition,
  Programme,
  StudentLeader,
} from '../types/portal';

const QUICK_ACCESS = [
  {
    title: 'Student Registration',
    desc: 'Create your student profile and submit your admission details for review.',
    to: '/register',
    icon: UserPlus,
  },
  {
    title: 'Check Results',
    desc: 'View published semester scores, grades, GPA, and printable result slips.',
    to: '/portal/results',
    icon: FileSpreadsheet,
  },
  {
    title: 'Course Registration',
    desc: 'Select eligible semester courses within unit limits and print your form.',
    to: '/portal/course-registration',
    icon: ClipboardList,
  },
  {
    title: 'School Fees & Payments',
    desc: 'Inspect fee schedules, initiate gateway payments, and download verified receipts.',
    to: '/portal/payments',
    icon: CreditCard,
  },
  {
    title: 'Course Information',
    desc: 'Browse academic programmes, course codes, credit units, and fee breakdowns.',
    to: '/courses',
    icon: BookOpen,
  },
  {
    title: 'Student Leadership',
    desc: "Meet Students' Union executives, departmental reps, and class representatives.",
    to: '/leadership',
    icon: Users,
  },
];

export const HomePage: React.FC = () => {
  const { settings } = usePortal();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [positions, setPositions] = useState<LeadershipPosition[]>([]);
  const [leaders, setLeaders] = useState<StudentLeader[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      getDepartments(),
      getProgrammes(),
      getCourses(),
      getAnnouncements(false),
      getLeadershipPositions(),
      getStudentLeaders(false),
    ])
      .then(([depts, progs, crs, anns, pos, ldrs]) => {
        if (!active) return;
        setDepartments(depts);
        setProgrammes(progs);
        setCourses(crs);
        setAnnouncements(anns.slice(0, 3));
        setPositions(pos);
        setLeaders(ldrs.filter((l) => !l.is_archived).slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const deptMap = new Map(departments.map((d) => [d.id, d]));
  const posMap = new Map(positions.map((p) => [p.id, p]));

  return (
    <div className="animate-fade-in bg-[#F5F7FB]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0B1D3A] text-white">
        {/* Subtle Architectural Academic Pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #C9A85C 1px, transparent 1px), radial-gradient(circle at 80% 75%, #174A8B 1.5px, transparent 1.5px)',
            backgroundSize: '42px 42px',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 sm:py-22 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A85C]/40 bg-[#174A8B]/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A85C]">
              <GraduationCap className="h-4 w-4" />
              <span>{settings.portal_title}</span>
            </div>

            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {settings.hero_headline}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              {settings.hero_subtext}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-md bg-[#C9A85C] px-6 py-3.5 text-sm font-bold text-[#0B1D3A] shadow-sm transition hover:bg-[#d8bc77]"
              >
                <span>Student Login</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#C9A85C] hover:text-[#C9A85C]"
              >
                <UserPlus className="h-4 w-4 text-[#C9A85C]" />
                <span>Register Now</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#C9A85C]/30 bg-white/5 p-6 backdrop-blur-xs sm:p-8">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A85C]">
                    Academic Overview
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-white">
                    Institutional Directory
                  </h2>
                </div>
                <ShieldCheck className="h-8 w-8 text-[#C9A85C]" />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-white/10 bg-[#0B1D3A]/60 p-4">
                  <p className="text-xs text-white/65">Departments</p>
                  <p className="mt-1 font-serif text-3xl font-bold text-white">
                    {loading ? '—' : departments.length}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0B1D3A]/60 p-4">
                  <p className="text-xs text-white/65">Programmes</p>
                  <p className="mt-1 font-serif text-3xl font-bold text-white">
                    {loading ? '—' : programmes.length}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0B1D3A]/60 p-4">
                  <p className="text-xs text-white/65">Courses Listed</p>
                  <p className="mt-1 font-serif text-3xl font-bold text-white">
                    {loading ? '—' : courses.length}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0B1D3A]/60 p-4">
                  <p className="text-xs text-white/65">Active Notices</p>
                  <p className="mt-1 font-serif text-3xl font-bold text-[#C9A85C]">
                    {loading ? '—' : announcements.length}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-[#C9A85C]/25 bg-[#174A8B]/25 p-3.5 text-xs leading-relaxed text-white/85">
                All academic records, course registrations, examination results, and fee receipts
                are governed by institutional database security.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#174A8B]">
            Student Services
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A] sm:text-4xl">
            Quick Portal Access
          </h2>
          <p className="mt-2 text-sm text-[#202B3C]/75">
            Navigate directly to registration, academic records, fee schedules, and student union
            services.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACCESS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                to={card.to}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#174A8B]/40 hover:shadow-md"
              >
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#0B1D3A] text-[#C9A85C] transition group-hover:bg-[#174A8B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[#0B1D3A]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#202B3C]/75">{card.desc}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#174A8B] group-hover:text-[#0B1D3A]">
                  <span>Open Service</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* About Institution + Why Choose Us */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#174A8B]">
              About the Institution
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0B1D3A] sm:text-4xl">
              {settings.institution_name}
            </h2>
            <p className="text-sm leading-relaxed text-[#202B3C]/80 sm:text-base">
              {settings.about_intro}
            </p>
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-4">
                <h3 className="font-serif text-lg font-bold text-[#0B1D3A]">Our Mission</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#202B3C]/75">
                  {settings.mission_statement}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-4">
                <h3 className="font-serif text-lg font-bold text-[#0B1D3A]">Our Vision</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#202B3C]/75">
                  {settings.vision_statement}
                </p>
              </div>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#174A8B] hover:text-[#0B1D3A]"
            >
              <span>Read Institutional Profile</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#C9A85C]/35 bg-[#0B1D3A] p-7 text-white sm:p-9">
              <div className="flex items-center gap-2.5 text-[#C9A85C]">
                <Award className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-[0.2em]">Why Choose Us</span>
              </div>
              <h3 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
                Built for Academic Integrity &amp; Clarity
              </h3>
              <ul className="mt-6 space-y-3.5">
                {settings.why_choose_us.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-white/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A85C]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Programmes */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#174A8B]">
              Academic Catalogue
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B1D3A] sm:text-4xl">
              Academic Programmes
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174A8B] hover:text-[#0B1D3A]"
          >
            <span>Explore Courses &amp; Fees</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {programmes.map((prog) => {
            const dept = deptMap.get(prog.department_id);
            return (
              <div
                key={prog.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <span className="inline-block rounded bg-[#0B1D3A]/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#174A8B]">
                    {prog.code}
                  </span>
                  <h3 className="mt-3 font-serif text-xl font-bold text-[#0B1D3A]">{prog.name}</h3>
                  <p className="mt-1 text-xs font-medium text-[#174A8B]">
                    <Building2 className="mr-1 inline h-3.5 w-3.5" />
                    {dept?.name || 'Academic Department'}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#202B3C]/75">
                    {prog.description}
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-[#202B3C]/70">
                  {prog.degree_type} • {prog.duration_years} Years
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Latest Announcements + Student Leadership Preview */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Announcements */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#174A8B]">
                  Notice Board
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#0B1D3A]">
                  Latest Announcements
                </h2>
              </div>
              <Bell className="h-6 w-6 text-[#C9A85C]" />
            </div>

            {announcements.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-[#F5F7FB] p-6 text-sm text-[#202B3C]/70">
                No announcements have been published yet.
              </div>
            ) : (
              <div className="space-y-4">
                {announcements.map((ann) => (
                  <article
                    key={ann.id}
                    className="rounded-xl border border-slate-200 bg-[#F5F7FB] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded bg-[#0B1D3A] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C9A85C]">
                        {ann.category}
                      </span>
                      <div className="flex items-center gap-2">
                        {ann.is_important && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                            Important
                          </span>
                        )}
                        <span className="text-xs text-[#202B3C]/60">
                          {formatDate(ann.published_at)}
                        </span>
                      </div>
                    </div>
                    <h3 className="mt-2.5 font-serif text-xl font-bold text-[#0B1D3A]">
                      {ann.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#202B3C]/75">
                      {ann.content}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Student Leadership Preview */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#174A8B]">
                  Students&apos; Union
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#0B1D3A]">
                  Student Leadership
                </h2>
              </div>
              <Link
                to="/leadership"
                className="text-xs font-bold uppercase tracking-wider text-[#174A8B] hover:text-[#0B1D3A]"
              >
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {leaders.map((leader) => {
                const pos = posMap.get(leader.position_id);
                return (
                  <div
                    key={leader.id}
                    className="rounded-xl border border-slate-200 bg-[#F5F7FB] p-4"
                  >
                    <div className="flex items-center gap-3">
                      {leader.photo_url ? (
                        <img
                          src={leader.photo_url}
                          alt={leader.full_name}
                          className="h-12 w-12 rounded-full object-cover border border-[#C9A85C]"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#C9A85C]/60 bg-[#0B1D3A] font-serif text-lg font-bold text-[#C9A85C]">
                          SU
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#0B1D3A]">
                          {leader.full_name}
                        </p>
                        <p className="truncate text-xs font-semibold text-[#174A8B]">
                          {pos?.title || 'Executive Member'}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#202B3C]/70">
                      {leader.biography}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Contact Strip */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-serif text-lg font-bold text-[#0B1D3A]">
                Institutional Support Desk
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs text-[#202B3C]/80 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#174A8B]" />
                  <span className="truncate">{settings.official_email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#174A8B]" />
                  <span>{settings.official_phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#174A8B]" />
                  <span className="truncate">{settings.institution_address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
