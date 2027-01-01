import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, MessageCircle, Copy, Check, Send, Loader2 } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';
import { BUSINESS_CONTACT } from '@shared/types/index';

const SERVICE_OPTIONS = [
  'Instagram Reels Editing',
  'YouTube Shorts Editing',
  'Professional Video Editing',
  'Social Media Content Editing',
  'Business Promotional Videos',
  'Custom Video Editing',
  'Basic Plan (₹399)',
  'Premium Plan (₹599)',
  'Professional Plan (₹699)',
];

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || searchParams.get('plan') || '';
  const { addToast } = useToastStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(
    SERVICE_OPTIONS.includes(initialService) ? initialService : 'Instagram Reels Editing'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleCopyPhone = async () => {
    await navigator.clipboard.writeText(BUSINESS_CONTACT.phone);
    setCopied(true);
    addToast({ title: 'Phone number copied', message: BUSINESS_CONTACT.phone, type: 'success' });
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitted(false);
    setSubmitting(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          phone: phone || null,
          subject: `Service Enquiry: ${service}`,
          message,
        }),
      });
      setSubmitted(true);
      addToast({
        title: 'Enquiry Submitted',
        message: 'Thank you! We will get back to you shortly.',
        type: 'success',
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Could not submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e6c875] mb-2">
          Let&apos;s Create Together
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-white">
          Contact jashu__editz
        </h1>
        <p className="mt-3 text-sm sm:text-base text-zinc-400">
          Share your footage goals, choose a service, or reach our studio directly by phone or
          WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Direct Studio Contact */}
        <div className="lg:col-span-5 space-y-5">
          <div className="luxury-glass rounded-3xl border border-white/10 p-7 space-y-5">
            <h2 className="font-display text-xl font-semibold text-white">Direct Studio Line</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Prefer a quick conversation? Call or message us on WhatsApp to discuss your Reel,
              Short, or promotional video project.
            </p>

            <div className="rounded-2xl border border-white/10 bg-[#08080e] p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                  Phone &amp; WhatsApp
                </p>
                <p className="font-display text-xl font-bold text-white mt-0.5">
                  {BUSINESS_CONTACT.phoneFormatted}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyPhone}
                className="p-2 rounded-xl border border-white/15 text-zinc-300 hover:text-white"
                aria-label="Copy phone number"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={BUSINESS_CONTACT.telHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-3 text-sm font-semibold text-white hover:brightness-110"
              >
                <Phone className="w-4 h-4" /> Call Now
              </a>
              <a
                href={BUSINESS_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 py-3 text-sm font-semibold text-emerald-300 hover:bg-emerald-900/50"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 luxury-glass rounded-3xl border border-white/10 p-7 sm:p-9">
          <h2 className="font-display text-xl font-semibold text-white mb-5">
            Project Enquiry Form
          </h2>

          {submitted && (
            <div className="mb-5 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
              Your enquiry has been received and stored. Our studio will contact you shortly.
            </div>
          )}
          {error && (
            <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/10 bg-[#08080e] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#08080e] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9866198903"
                  className="w-full rounded-xl border border-white/10 bg-[#08080e] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Service Selection
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#08080e] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Message</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your footage, platform, and editing style..."
                className="w-full rounded-xl border border-white/10 bg-[#08080e] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {submitting ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
