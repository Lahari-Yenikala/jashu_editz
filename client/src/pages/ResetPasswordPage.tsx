import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      addToast({ title: 'Password updated', message: 'You can now log in.', type: 'success' });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Password reset failed');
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
        <h1 className="font-display text-2xl font-bold">Reset password</h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">Enter your reset token and new password.</p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1.5">Reset Token</label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste your reset token"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl btn-royal-green py-3 text-sm font-semibold disabled:opacity-60"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Reset Password
          </button>
        </form>
      </div>
    </div>
  );
}
