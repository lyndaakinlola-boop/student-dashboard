import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { AcademicCrestLogo } from '../../components/AcademicCrestLogo';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { isSupabaseConfigured, signInAdmin } from '../../lib/api';

export const AdminLoginPage: React.FC = () => {
  const { session, setSessionLocal } = usePortal();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (session && session.role_code !== 'student') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const admin = await signInAdmin(email, password);
      setSessionLocal(admin);
      showToast(`Signed in as ${admin.full_name}`);
      navigate('/admin');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Administrator authentication failed.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in flex min-h-[78vh] items-center justify-center bg-[#F5F7FB] px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-[#C9A85C]/40 bg-white p-8 shadow-sm">
        <div className="text-center">
          <AcademicCrestLogo variant="dark" size="md" />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0B1D3A] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C9A85C]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Authorised Personnel Only</span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#0B1D3A]">
            Administrator Portal
          </h1>
          <p className="mt-1 text-xs text-[#202B3C]/70">
            Role-based access control for academic, financial, and institutional management.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-950">
            <strong>Local Preview Mode:</strong> Supabase <code>.env</code> is not configured yet.
            Demo preview credentials: <code>admin@freejmi-cjmrc.edu</code> /{' '}
            <code>CjmrcAdmin2026!</code>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
              Administrator Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#0B1D3A] py-3 text-sm font-semibold text-white transition hover:bg-[#174A8B] disabled:opacity-60"
          >
            {loading ? 'Verifying Credentials...' : 'Access Admin Console'}
          </button>
        </form>
      </div>
    </div>
  );
};
