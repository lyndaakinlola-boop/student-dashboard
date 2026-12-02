import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail } from 'lucide-react';
import { sendPasswordRecoveryEmail } from '../lib/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await sendPasswordRecoveryEmail(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send recovery link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F5F7FB] px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
        <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">Password Recovery</h1>
        <p className="mt-1.5 text-xs text-[#202B3C]/75">
          Enter your registered email address to receive a secure password reset link.
        </p>

        {sent ? (
          <div className="mt-6 rounded-lg border border-[#C9A85C] bg-[#F5F7FB] p-5 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-[#174A8B]" />
            <p className="mt-2 text-sm text-[#0B1D3A]">
              If an account exists for <strong>{email}</strong>, a recovery email has been sent.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-block text-xs font-semibold text-[#174A8B] hover:underline"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-800">
                {error}
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                Registered Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0B1D3A] py-3 text-sm font-semibold text-white hover:bg-[#174A8B]"
            >
              <Mail className="h-4 w-4 text-[#C9A85C]" />
              <span>{loading ? 'Sending...' : 'Send Recovery Link'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
