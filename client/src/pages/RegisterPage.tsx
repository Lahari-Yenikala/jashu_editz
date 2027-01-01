import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, MailCheck, UserPlus, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { apiRequest } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';

export function RegisterPage() {
  const { register } = useAuthStore();
  const { addToast } = useToastStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [registeredInfo, setRegisteredInfo] = useState<{
    email: string;
    emailSent: boolean;
    message: string;
    devVerificationToken?: string;
  } | null>(null);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      const res = await register(fullName, email, password, confirmPassword);
      setRegisteredInfo({
        email: res.user.email,
        emailSent: res.emailSent,
        message: res.message,
        devVerificationToken: res.devVerificationToken,
      });
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!registeredInfo) return;
    setResending(true);
    try {
      const res = await apiRequest<{ emailSent: boolean; message: string }>(
        '/api/auth/resend-verification',
        {
          method: 'POST',
          body: JSON.stringify({ email: registeredInfo.email }),
        }
      );
      addToast({
        title: res.emailSent ? 'Verification Email Sent' : 'Email Delivery Notice',
        message: res.message,
        type: res.emailSent ? 'success' : 'info',
      });
    } catch (err: any) {
      addToast({ title: 'Error', message: err.message, type: 'error' });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-gradient-to-br from-[#022C22] via-[#090909] to-[#171717] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glossy-white-card rounded-3xl p-7 sm:p-9 text-[#090909]">
        {registeredInfo ? (
          <div className="space-y-5 text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-[#064E3B]/10 text-[#064E3B] flex items-center justify-center">
              {registeredInfo.emailSent ? (
                <MailCheck className="w-7 h-7" />
              ) : (
                <CheckCircle2 className="w-7 h-7" />
              )}
            </div>
            <h1 className="font-display text-2xl font-bold text-[#090909]">
              Verify Your Email Address
            </h1>
            <p className="text-sm text-[#171717] leading-relaxed">{registeredInfo.message}</p>

            {registeredInfo.devVerificationToken && (
              <div className="rounded-xl border border-[#047857]/30 bg-[#F8FAF9] p-3 text-xs text-[#064E3B]">
                <p className="font-semibold mb-1">Development Verification Link:</p>
                <Link
                  to={`/verify-email?token=${encodeURIComponent(registeredInfo.devVerificationToken)}`}
                  className="underline font-bold"
                >
                  Click here to verify {registeredInfo.email} →
                </Link>
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="w-full rounded-xl border border-[#064E3B] py-2.5 text-sm font-semibold text-[#064E3B] hover:bg-[#064E3B]/5 disabled:opacity-60"
              >
                {resending ? 'Sending...' : 'Resend Verification Email'}
              </button>
              <Link
                to="/"
                className="w-full inline-flex items-center justify-center rounded-xl btn-royal-green py-3 text-sm font-semibold"
              >
                Back to Customer Login
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#064E3B]">
                jashu__editz
              </p>
              <h1 className="font-display text-2xl font-bold text-[#090909] mt-1">
                Create Customer Account
              </h1>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Register to book editing services, upload raw footage, and track orders.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] placeholder-[#A1A1AA] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                />
              </div>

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
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] placeholder-[#A1A1AA] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Password (min 8 chars, letters + numbers)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 pr-10 text-sm text-[#090909] placeholder-[#A1A1AA] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#090909]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] placeholder-[#A1A1AA] focus:border-[#064E3B] focus:bg-white focus:outline-none"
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
                  <UserPlus className="w-4 h-4" />
                )}
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-[#171717]">
              Already have a verified account?{' '}
              <Link to="/" className="font-bold text-[#064E3B] underline hover:text-[#047857]">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
