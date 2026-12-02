import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';
import { AcademicCrestLogo } from '../components/AcademicCrestLogo';
import { useToast } from '../context/ToastContext';
import {
  getAcademicSessions,
  getDepartments,
  getProgrammes,
  registerStudent,
} from '../lib/api';
import type { AcademicSession, Department, Programme } from '../types/portal';

export const RegisterPage: React.FC = () => {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    gender: 'Prefer not to say' as 'Male' | 'Female' | 'Other' | 'Prefer not to say',
    residential_address: '',
    admission_number: '',
    department_id: '',
    programme_id: '',
    academic_level: 100,
    current_session_id: '',
    password: '',
    confirm_password: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{
    requiresEmailVerification: boolean;
    approvalStatus: string;
  } | null>(null);

  useEffect(() => {
    Promise.all([getDepartments(), getProgrammes(), getAcademicSessions()]).then(
      ([depts, progs, sess]) => {
        setDepartments(depts);
        setProgrammes(progs);
        setSessions(sess);
        const firstDept = depts[0]?.id || '';
        const firstProg = progs.find((p) => p.department_id === firstDept)?.id || progs[0]?.id || '';
        const currentSess = sess.find((s) => s.is_current)?.id || sess[0]?.id || '';
        setForm((f) => ({
          ...f,
          department_id: firstDept,
          programme_id: firstProg,
          current_session_id: currentSess,
        }));
      }
    );
  }, []);

  const deptProgrammes = programmes.filter((p) => p.department_id === form.department_id);

  const handleDepartmentChange = (deptId: string) => {
    const matching = programmes.find((p) => p.department_id === deptId);
    setForm((f) => ({
      ...f,
      department_id: deptId,
      programme_id: matching?.id || '',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.password !== form.confirm_password) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerStudent({
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        date_of_birth: form.date_of_birth,
        gender: form.gender,
        residential_address: form.residential_address,
        admission_number: form.admission_number,
        department_id: form.department_id,
        programme_id: form.programme_id,
        academic_level: Number(form.academic_level),
        current_session_id: form.current_session_id,
        password: form.password,
      });
      setDone(res);
      showToast('Student registration submitted successfully!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete registration.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in bg-[#F5F7FB] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="border-b border-slate-100 pb-6 text-center">
          <AcademicCrestLogo variant="dark" size="md" />
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#0B1D3A]">
            Student Registration
          </h1>
          <p className="mt-1.5 text-sm text-[#202B3C]/75">
            Register your official academic profile to access courses, results, and fee portals.
          </p>
        </div>

        {done ? (
          <div className="mt-8 rounded-xl border border-[#C9A85C] bg-[#F5F7FB] p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#174A8B]" />
            <h2 className="mt-3 font-serif text-2xl font-bold text-[#0B1D3A]">
              Registration Submitted
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#202B3C]/80">
              {done.requiresEmailVerification
                ? 'Please check your email inbox to confirm your email address. '
                : ''}
              Your student registration status is currently{' '}
              <strong className="uppercase text-[#174A8B]">{done.approvalStatus}</strong>. Once an
              administrator approves your admission record and assigns your Student ID, full portal
              services will be enabled.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/login"
                className="rounded-md bg-[#0B1D3A] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#174A8B]"
              >
                Proceed to Student Login
              </Link>
              <Link
                to="/"
                className="rounded-md border border-slate-300 bg-white px-6 py-2.5 text-xs font-semibold text-[#0B1D3A]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 rounded-md border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Surname, First Name Middle Name"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="student@example.com"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+234 800 000 0000"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={form.date_of_birth}
                  onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) =>
                    setForm({ ...form, gender: e.target.value as typeof form.gender })
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Residential Address *
                </label>
                <input
                  type="text"
                  required
                  value={form.residential_address}
                  onChange={(e) => setForm({ ...form, residential_address: e.target.value })}
                  placeholder="Street, City, State"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Admission / Application Number (if applicable)
                </label>
                <input
                  type="text"
                  value={form.admission_number}
                  onChange={(e) => setForm({ ...form, admission_number: e.target.value })}
                  placeholder="e.g. ADM/2025/0142"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Department *
                </label>
                <select
                  required
                  value={form.department_id}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Programme *
                </label>
                <select
                  required
                  value={form.programme_id}
                  onChange={(e) => setForm({ ...form, programme_id: e.target.value })}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                >
                  {(deptProgrammes.length ? deptProgrammes : programmes).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Academic Level *
                </label>
                <select
                  value={form.academic_level}
                  onChange={(e) => setForm({ ...form, academic_level: Number(e.target.value) })}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                >
                  {[100, 200, 300, 400, 500].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl} Level
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Academic Session *
                </label>
                <select
                  required
                  value={form.current_session_id}
                  onChange={(e) => setForm({ ...form, current_session_id: e.target.value })}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Password * (min. 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.confirm_password}
                  onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0B1D3A] py-3.5 text-sm font-semibold text-white transition hover:bg-[#174A8B] disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4 text-[#C9A85C]" />
              <span>{submitting ? 'Creating Account...' : 'Submit Student Registration'}</span>
            </button>

            <p className="text-center text-xs text-[#202B3C]/70">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-[#174A8B] hover:underline">
                Log in to Student Portal
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
