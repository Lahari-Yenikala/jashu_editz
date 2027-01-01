import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2 } from 'lucide-react';
import { apiRequest } from '@/services/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [devToken, setDevToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string; devResetToken?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );
      setMessage(res.message);
      if (res.devResetToken) setDevToken(res.devResetToken);
    } catch (err: any) {
      setError(err.message || 'Could not process request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-gradient-to-br from-[#022C22] via-[#090909] to-[#171717] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glossy-white-card rounded-3xl p-7 sm:p-8 text-[#090909]">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:text-[#047857] mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to login
        </Link>
        <h1 className="font-display text-2xl font-bold">Forgot password</h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Enter your account email to generate a verified password reset token.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 rounded-xl border border-[#047857]/40 bg-[#064E3B]/10 px-4 py-3 text-xs text-[#064E3B] space-y-2">
            <p>{message}</p>
            {devToken && (
              <Link
                to={`/reset-password?token=${encodeURIComponent(devToken)}`}
                className="inline-block underline font-bold"
              >
                Continue to Reset Password →
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl btn-royal-green py-3 text-sm font-semibold disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            Send Reset Instructions
          </button>
        </form>
      </div>
    </div>
  );
}
