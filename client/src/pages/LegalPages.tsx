import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BUSINESS_CONTACT } from '@shared/types/index';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6 text-zinc-300">
      <h1 className="font-display text-3xl font-bold text-white">Terms & Conditions</h1>
      <p className="text-sm leading-relaxed">
        Welcome to <strong>jashu__editz</strong>. By registering or using our online video editing
        platform, you agree to upload only media you own or have rights to edit and publish.
      </p>
      <p className="text-sm leading-relaxed">
        Uploaded media and exported renders are isolated to your authenticated account. Plan pricing,
        storage limits, and export quotas are governed by the active plan configured in our system.
      </p>
      <p className="text-sm leading-relaxed">
        For support or billing questions, contact us at{' '}
        <a href={BUSINESS_CONTACT.telHref} className="text-violet-400 underline">
          {BUSINESS_CONTACT.phone}
        </a>
        .
      </p>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6 text-zinc-300">
      <h1 className="font-display text-3xl font-bold text-white">Privacy Policy</h1>
      <p className="text-sm leading-relaxed">
        <strong>jashu__editz</strong> respects your privacy. Account passwords are stored using
        bcrypt hashing, and sessions are secured via HTTP-only cookies.
      </p>
      <p className="text-sm leading-relaxed">
        Your projects, uploaded videos, audio tracks, and AI generation history are private to your
        user account and are never shared with other users.
      </p>
      <p className="text-sm leading-relaxed">
        If you have privacy enquiries, reach out via our{' '}
        <Link to="/contact" className="text-violet-400 underline">
          Contact page
        </Link>{' '}
        or call {BUSINESS_CONTACT.phone}.
      </p>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
      <div className="font-display text-6xl font-bold bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
        404
      </div>
      <h1 className="font-display text-2xl font-bold text-white">Page Not Found</h1>
      <p className="text-sm text-zinc-400 max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>
    </div>
  );
}
