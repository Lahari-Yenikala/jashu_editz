import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Film, Loader2, LogIn, MailCheck, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { apiRequest } from '@/services/api';

export function LoginPage() {
  const { user, initialized, login } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (initialized && user) {
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/dashboard', { replace: true });
    }
  }, [initialized, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setUnverifiedEmail('');
    setSubmitting(true);
    try {
      const loggedIn = await login(email, password);
      addToast({
        title: 'Welcome back',
        message: `Signed in as ${loggedIn.fullName}`,
        type: 'success',
      });
      const target = from || (loggedIn.role === 'admin' ? '/admin/dashboard' : '/dashboard');
      navigate(target, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Login failed');
      if (err.status === 403 || String(err.message).toLowerCase().includes('not verified')) {
        setUnverifiedEmail(email);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!unverifiedEmail) return;
    setResending(true);
    try {
      const res = await apiRequest<{ emailSent: boolean; message: string }>(
        '/api/auth/resend-verification',
        {
          method: 'POST',
          body: JSON.stringify({ email: unverifiedEmail }),
        }
      );
      addToast({
        title: res.emailSent ? 'Verification Email Sent' : 'Email Service Notice',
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
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Brand Showcase Column */}
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left px-2">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#A1A1AA]/30 bg-[#064E3B]/40 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#F8FAF9]">
            <Film className="w-3.5 h-3.5 text-white" />
            jashu__editz • Create. Edit. Express.
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight shiny-white-text leading-[1.08]">
            Your Vision. Our Creative Edge.
          </h1>

          <p className="text-sm sm:text-base text-[#E5E7EB] leading-relaxed max-w-lg mx-auto lg:mx-0">
            Sign in to your private customer portal to submit raw footage, choose an editing
            package, and track your Instagram Reels, YouTube Shorts, and promotional videos.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
            <Link
              to="/home"
              className="inline-flex items-center gap-2 rounded-xl border border-[#A1A1AA]/30 bg-[#171717]/80 px-5 py-2.5 text-xs font-semibold text-white hover:border-white/50 transition-colors"
            >
              Explore Studio Showcase <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-[#047857]/60 bg-[#064E3B]/30 px-5 py-2.5 text-xs font-semibold text-[#F8FAF9] hover:bg-[#064E3B]/60 transition-colors"
            >
              View Plans (₹399 – ₹699)
            </Link>
          </div>
        </div>

        {/* Glossy White Customer Login Card */}
        <div className="lg:col-span-6">
          <div className="glossy-white-card rounded-3xl p-7 sm:p-9 text-[#090909]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#064E3B]">
                  Customer Portal
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#090909] mt-1">
                  Welcome Back
                </h2>
              </div>
              <div className="h-11 w-11 rounded-2xl bg-[#064E3B] text-white flex items-center justify-center shadow-md">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900 space-y-2">
                <p className="font-medium">{error}</p>
                {unverifiedEmail && (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B] underline hover:text-[#047857]"
                  >
                    <MailCheck className="w-3.5 h-3.5" />
                    {resending ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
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
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-4 py-3 text-sm text-[#090909] placeholder-[#A1A1AA] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#171717]">Password</label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-[#064E3B] hover:text-[#047857]"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-4 py-3 pr-11 text-sm text-[#090909] placeholder-[#A1A1AA] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#090909]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl btn-royal-green py-3.5 text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#171717]">
              <span>New to jashu__editz?</span>
              <Link
                to="/register"
                className="font-bold text-[#064E3B] hover:text-[#047857] underline"
              >
                Create Customer Account →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
