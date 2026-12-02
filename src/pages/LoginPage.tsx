import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, LogIn } from 'lucide-react';
import { AcademicCrestLogo } from '../components/AcademicCrestLogo';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import { signInStudent } from '../lib/api';

export const LoginPage: React.FC = () => {
  const { session, setSessionLocal } = usePortal();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (session) {
    return <Navigate to={session.role_code === 'student' ? '/portal' : '/admin'} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await signInStudent(email, password);
      setSessionLocal(user);
      showToast(`Welcome back, ${user.full_name}`);
      navigate('/portal');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in flex min-h-[75vh] items-center justify-center bg-[#F5F7FB] px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <AcademicCrestLogo variant="dark" size="md" />
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#0B1D3A]">Student Login</h1>
          <p className="mt-1 text-xs text-[#202B3C]/70">
            Sign in with your registered email and password to access your academic portal.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#0B1D3A]">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#174A8B] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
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
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0B1D3A] py-3 text-sm font-semibold text-white transition hover:bg-[#174A8B] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4 text-[#C9A85C]" />
            <span>{loading ? 'Signing In...' : 'Sign In to Portal'}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-[#202B3C]/70">
          New student?{' '}
          <Link to="/register" className="font-semibold text-[#174A8B] hover:underline">
            Register an account
          </Link>
        </div>
      </div>
    </div>
  );
};
