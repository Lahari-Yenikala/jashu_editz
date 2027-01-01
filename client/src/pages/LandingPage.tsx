import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clapperboard,
  Film,
  Instagram,
  Megaphone,
  MessageCircle,
  Phone,
  Play,
  Sliders,
  Sparkles,
  Wand2,
  Youtube,
} from 'lucide-react';
import { apiRequest } from '@/services/api';
import { BUSINESS_CONTACT, type PricingPlanDTO } from '@shared/types/index';

const SERVICES = [
  {
    id: 'Instagram Reels Editing',
    icon: Instagram,
    tag: 'Vertical 9:16',
    title: 'Instagram Reels Editing',
    desc: 'Scroll-stopping vertical cuts, beat-synced transitions, kinetic captions, and rich color tones tailored for Instagram discovery.',
  },
  {
    id: 'YouTube Shorts Editing',
    icon: Youtube,
    tag: 'High Retention',
    title: 'YouTube Shorts Editing',
    desc: 'Crisp opening hooks, dynamic pacing, clean audio leveling, and 1080p vertical exports built for YouTube Shorts feeds.',
  },
  {
    id: 'Professional Video Editing',
    icon: Clapperboard,
    tag: 'Full Post-Production',
    title: 'Professional Video Editing',
    desc: 'Multi-track narrative assembly, precision trimming, exposure and saturation grading, and smooth visual continuity.',
  },
  {
    id: 'Social Media Content Editing',
    icon: Sparkles,
    tag: 'Multi-Platform',
    title: 'Social Media Content Editing',
    desc: 'Formatted deliverables across 9:16, 4:5, 1:1, and 16:9 with styled subtitles and cohesive creator branding.',
  },
  {
    id: 'Business Promotional Videos',
    icon: Megaphone,
    tag: 'Brand & Commercial',
    title: 'Business Promotional Videos',
    desc: 'Polished product showcases, service explainers, and launch reels designed to elevate brand authority and clarity.',
  },
  {
    id: 'Custom Video Editing',
    icon: Wand2,
    tag: 'Bespoke Scope',
    title: 'Custom Video Editing',
    desc: 'Tailored editing workflows for campaigns, event recaps, vlogs, or multi-video creator retainers.',
  },
];

function buildWhatsAppPlanUrl(planName: string, price: number) {
  const text = `Hello, I am interested in the ${planName} video editing plan priced at ₹${price}. Please share the details.`;
  return `https://wa.me/91${BUSINESS_CONTACT.phone}?text=${encodeURIComponent(text)}`;
}

export function LandingPage() {
  const [plans, setPlans] = useState<PricingPlanDTO[]>([]);

  useEffect(() => {
    apiRequest<{ plans: PricingPlanDTO[] }>('/api/pricing')
      .then((res) => setPlans(res.plans.slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <div className="bg-[#06060a] text-zinc-100">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
        {/* Ambient Studio Lighting (Ash Silver + Royal Violet) */}
        <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-[540px] w-[960px] rounded-full bg-[radial-gradient(ellipse_at_center,_rgba(228,228,231,0.11),_rgba(124,58,237,0.16)_42%,_rgba(37,99,235,0.08)_65%,_transparent_78%)] blur-2xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-zinc-300/20 bg-zinc-200/[0.06] px-4 py-1.5 text-xs font-semibold tracking-wide text-zinc-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15)]">
                <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_#fff]" />
                jashu__editz • Create. Edit. Express.
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4rem] font-bold tracking-tight leading-[1.06]">
                <span className="pearl-gradient">Your Vision.</span>{' '}
                <span className="bg-gradient-to-r from-white via-violet-200 to-blue-300 bg-clip-text text-transparent">
                  Our Creative Edge.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Premium video editing that transforms ordinary footage into extraordinary content.
                Crafted for Instagram Reels, YouTube Shorts, creators, and modern brands.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-1">
                <a
                  href="#services"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-b from-white via-zinc-100 to-zinc-300 px-7 py-3.5 text-sm font-semibold text-zinc-950 shadow-[0_0_30px_rgba(255,255,255,0.2)] ring-1 ring-white/60 hover:brightness-105 transition-all"
                >
                  Explore Our Services <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/contact"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-400/25 bg-zinc-300/[0.06] px-7 py-3.5 text-sm font-semibold text-zinc-100 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)] hover:border-white/40 hover:bg-zinc-200/10 transition-all"
                >
                  Get a Custom Quote
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#e6c875]" /> 9:16 Reels &amp; Shorts
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#e6c875]" /> Cinematic Color Grading
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#e6c875]" /> 1080p 60 FPS Mastering
                </span>
              </div>
            </div>

            {/* Luxury Video-Editing Visual Composition */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="luxury-glass rounded-3xl border border-white/10 p-5 shadow-2xl shadow-black/80">
                  {/* Top Studio Bar */}
                  <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#e6c875]/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                      <span className="ml-2 text-[11px] font-medium text-zinc-400">
                        jashu__editz • Master Sequence
                      </span>
                    </div>
                    <span className="rounded-md bg-violet-500/15 border border-violet-400/30 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                      1080p • 60 FPS
                    </span>
                  </div>

                  {/* Dual Reel Frames + Color Preview */}
                  <div className="grid grid-cols-12 gap-3.5 items-stretch">
                    {/* Primary 9:16 Reel Frame */}
                    <div className="col-span-7 relative aspect-[9/14] rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-[#1d1438] via-[#0e1228] to-[#08080e] p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-semibold text-[#e6c875] border border-[#e6c875]/30">
                          9:16 REEL
                        </span>
                        <Play className="w-4 h-4 text-white/80 fill-current" />
                      </div>
                      <div className="space-y-2">
                        <div className="h-1 w-10 rounded-full bg-[#e6c875]" />
                        <p className="font-display text-sm font-bold text-white leading-snug">
                          Cinematic Pacing &amp; Visual Storytelling
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Color Grade • Motion Text • Audio Mix
                        </p>
                      </div>
                    </div>

                    {/* Right Studio Controls */}
                    <div className="col-span-5 flex flex-col gap-3">
                      <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 flex flex-col justify-between">
                        <Sliders className="w-4 h-4 text-violet-400" />
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                            Color Grade
                          </p>
                          <p className="text-xs font-semibold text-white mt-0.5">
                            Cinematic LUT
                          </p>
                          <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                            <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-violet-500 to-blue-500" />
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 flex flex-col justify-between">
                        <Film className="w-4 h-4 text-[#e6c875]" />
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                            Transitions
                          </p>
                          <p className="text-xs font-semibold text-white mt-0.5">
                            Fade • Dissolve • Zoom
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Multi-Track Timeline Visual */}
                  <div className="mt-4 rounded-2xl border border-white/[0.07] bg-[#08080e] p-3 space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-zinc-500">
                      <span>TIMELINE</span>
                      <span className="font-mono text-zinc-400">00:00 — 00:30</span>
                    </div>
                    <div className="h-3 rounded bg-violet-600/35 border border-violet-500/40 w-full relative overflow-hidden">
                      <div className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-violet-600/60 to-blue-600/60" />
                    </div>
                    <div className="h-2.5 rounded bg-blue-600/30 border border-blue-500/35 w-5/6" />
                    <div className="h-2 rounded bg-[#e6c875]/30 border border-[#e6c875]/40 w-3/4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="py-20 sm:py-24 border-t border-white/[0.06] bg-[#09090f]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e6c875] mb-2">
              Our Craft
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Tailored Video Editing Services
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-400">
              Every project is edited with precision pacing, balanced sound, and platform-ready
              exports.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.id}
                  className="group ash-card rounded-2xl p-6 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/20 to-blue-600/20 border border-violet-500/30 text-violet-300 group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-zinc-400">
                        {service.tag}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">{service.desc}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/[0.06]">
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.id)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e6c875] hover:text-white transition-colors"
                    >
                      Enquire for this Service <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PRICING PREVIEW */}
      {plans.length > 0 && (
        <section className="py-20 sm:py-24 border-t border-white/[0.06]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e6c875] mb-2">
                Transparent Packages
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                Choose Your Editing Plan
              </h2>
              <p className="mt-3 text-sm sm:text-base text-zinc-400">
                Three clear service tiers built for creators and businesses. Order directly via
                WhatsApp.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {plans.map((plan) => {
                const isRecommended = plan.name.toLowerCase() === 'premium';
                return (
                  <div
                    key={plan.id}
                    className={`rounded-3xl border p-7 flex flex-col justify-between transition-all ${
                      isRecommended
                        ? 'border-[#e6c875]/60 bg-gradient-to-b from-[#17132b] via-[#10101c] to-[#0a0a11] shadow-2xl shadow-violet-600/15 relative'
                        : 'border-white/10 luxury-glass'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                        {isRecommended && (
                          <span className="rounded-full bg-[#e6c875] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                            Recommended
                          </span>
                        )}
                      </div>
                      <div className="mt-4 flex items-baseline gap-1.5">
                        <span className="font-display text-4xl font-bold text-white">
                          ₹{Math.round(plan.price)}
                        </span>
                        <span className="text-xs text-zinc-400">/ {plan.billingPeriod}</span>
                      </div>
                      <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
                        {plan.description}
                      </p>
                      <ul className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-5">
                        {plan.features.slice(0, 4).map((f, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                            <Check className="w-4 h-4 text-[#e6c875] shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href={buildWhatsAppPlanUrl(plan.name, Math.round(plan.price))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-7 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all ${
                        isRecommended
                          ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/25 hover:brightness-110'
                          : 'border border-white/15 bg-white/[0.04] text-white hover:border-[#e6c875]/60'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4" /> Order via WhatsApp
                    </a>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <Link
                to="/pricing"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-400 hover:text-violet-300"
              >
                Compare full plan features <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA BAND */}
      <section className="py-16 border-t border-white/[0.06] bg-[#09090f]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-violet-500/25 bg-gradient-to-br from-[#161128] via-[#101222] to-[#0a0a10] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e6c875]">
                Start Your Project
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
                Ready to elevate your next Reel or Short?
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                Speak directly with jashu__editz on{' '}
                <a href={BUSINESS_CONTACT.telHref} className="font-semibold text-[#e6c875] underline">
                  {BUSINESS_CONTACT.phone}
                </a>{' '}
                or send your footage requirements online.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={BUSINESS_CONTACT.telHref}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white hover:border-[#e6c875]/60"
              >
                <Phone className="w-4 h-4 text-[#e6c875]" /> Call {BUSINESS_CONTACT.phone}
              </a>
              <a
                href={BUSINESS_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white hover:brightness-110"
              >
                Contact Form
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
