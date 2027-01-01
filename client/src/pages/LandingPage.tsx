import { Link } from 'react-router-dom';
import {
  Sparkles,
  Scissors,
  Wand2,
  Layers,
  Download,
  Smartphone,
  ArrowRight,
  Phone,
  MessageCircle,
  Play,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { BUSINESS_CONTACT } from '@shared/types/index';

export function LandingPage() {
  const { user } = useAuthStore();

  const features = [
    {
      icon: Scissors,
      title: 'Multi-Track Timeline',
      desc: 'Trim, split, reorder, and merge video, audio, text, and subtitle tracks with frame-accurate control.',
    },
    {
      icon: Wand2,
      title: 'Filters & Transitions',
      desc: 'Apply cinematic color presets, brightness/contrast/saturation tuning, and smooth fade, dissolve, slide, or zoom transitions.',
    },
    {
      icon: Sparkles,
      title: 'Gemini AI Studio',
      desc: 'Generate viral captions, hashtags, titles, opening hooks, and scene-by-scene scripts in seconds.',
    },
    {
      icon: Layers,
      title: 'Aspect Ratio Presets',
      desc: 'Switch effortlessly between 9:16 Reels/Shorts, 16:9 YouTube, 1:1 Square, 4:5 Portrait, and 4:3.',
    },
    {
      icon: Download,
      title: 'Server-Side FFmpeg Export',
      desc: 'Render crisp 720p & 1080p MP4 videos at 30 or 60 FPS on the server and download directly.',
    },
    {
      icon: Smartphone,
      title: 'Mobile-First Studio',
      desc: 'Edit on desktop, tablet, or smartphone with touch-friendly timeline controls and PWA support.',
    },
  ];

  return (
    <div className="bg-[#07070b] text-zinc-100">
      {/* Hero */}
      <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.22),_transparent_60%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-300 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Online Reels & YouTube Shorts Studio
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white max-w-4xl mx-auto leading-[1.08]">
            Create. Edit.{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
              Express.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            <strong className="text-white">jashu__editz</strong> is a production-grade online video
            editing platform built for creators, influencers, and brands. Cut clips, style captions,
            generate AI hooks, and export 1080p MP4s anywhere.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-violet-600/30 hover:opacity-95 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              {user ? 'Open Dashboard' : 'Start Editing'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-6 py-3.5 text-sm font-semibold text-zinc-200 hover:border-violet-500/50 hover:text-white transition-all"
            >
              View Pricing
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 border-t border-zinc-800/70 bg-[#0a0a10]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Everything you need to ship standout Reels
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-400">
              Built with a real multi-track timeline, server-side FFmpeg rendering, and Gemini AI
              creative tools.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-2xl border border-zinc-800/90 bg-[#11111a] p-6 hover:border-violet-500/40 transition-all"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/20 to-blue-600/20 border border-violet-500/30 text-violet-400 mb-4 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">{feat.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Support & Contact CTA */}
      <section className="py-16 border-t border-zinc-800/70">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-[#141124] to-[#0d111e] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Need custom plans or creator support?
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                Reach out to jashu__editz directly at{' '}
                <a href={BUSINESS_CONTACT.telHref} className="text-violet-300 font-semibold underline">
                  {BUSINESS_CONTACT.phone}
                </a>{' '}
                or send an enquiry online.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={BUSINESS_CONTACT.telHref}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/90 px-4 py-2.5 text-sm font-semibold text-white hover:border-violet-500"
              >
                <Phone className="w-4 h-4 text-violet-400" /> Call {BUSINESS_CONTACT.phone}
              </a>
              <a
                href={BUSINESS_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-900/50"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
