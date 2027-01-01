import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BUSINESS_CONTACT } from '@shared/types/index';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6 text-[#E5E7EB]">
      <h1 className="font-display text-3xl font-bold text-white">Terms &amp; Conditions</h1>
      <p className="text-sm leading-relaxed">
        Welcome to <strong>jashu__editz</strong>. By registering or submitting raw footage for
        video editing services, you confirm that you own or hold rights to the uploaded media.
      </p>
      <p className="text-sm leading-relaxed">
        All uploaded footage and editing orders are isolated to your verified customer account.
        Package pricing (Basic ₹399, Premium ₹599, Professional ₹699) is managed through our
        platform.
      </p>
      <p className="text-sm leading-relaxed">
        For support, call{' '}
        <a href={BUSINESS_CONTACT.telHref} className="text-[#047857] underline font-semibold">
          {BUSINESS_CONTACT.phone}
        </a>
        .
      </p>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6 text-[#E5E7EB]">
      <h1 className="font-display text-3xl font-bold text-white">Privacy Policy</h1>
      <p className="text-sm leading-relaxed">
        <strong>jashu__editz</strong> protects customer privacy. Passwords are hashed with bcrypt,
        accounts require email verification, and sessions use HTTP-only cookies.
      </p>
      <p className="text-sm leading-relaxed">
        Your raw footage, editing instructions, and orders are stored privately and accessible only
        to your authenticated account and authorized studio administrators.
      </p>
      <p className="text-sm leading-relaxed">
        For privacy enquiries, visit our{' '}
        <Link to="/contact" className="text-[#047857] underline font-semibold">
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
      <div className="font-display text-6xl font-bold shiny-white-text">404</div>
      <h1 className="font-display text-2xl font-bold text-white">Page Not Found</h1>
      <p className="text-sm text-[#A1A1AA] max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/home"
        className="inline-flex items-center gap-2 rounded-xl btn-royal-green px-5 py-2.5 text-sm font-semibold"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>
    </div>
  );
}
