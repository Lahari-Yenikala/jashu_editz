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
  ShieldCheck,
  Sliders,
  Sparkles,
  UploadCloud,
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
    desc: 'Scroll-stopping vertical cuts, beat-synced transitions, kinetic captions, and rich color grading tailored for Instagram discovery.',
  },
  {
    id: 'YouTube Shorts Editing',
    icon: Youtube,
    tag: 'High Retention',
    title: 'YouTube Shorts Editing',
    desc: 'Crisp opening hooks, dynamic pacing, clean audio leveling, and 1080p vertical exports engineered for YouTube Shorts feeds.',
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

const WHY_CHOOSE_US = [
  {
    icon: Sliders,
    title: 'Precision Craftsmanship',
    desc: 'Frame-accurate cuts, balanced audio mixing, and intentional color grading on every deliverable.',
  },
  {
    icon: ShieldCheck,
    title: 'Private Footage Security',
    desc: 'Your raw clips are uploaded to private customer-isolated storage and never exposed publicly.',
  },
  {
    icon: Film,
    title: 'Platform-Ready Mastering',
    desc: 'Exported in crisp 1080p MP4 (30 or 60 FPS) across 9:16, 16:9, 1:1, and 4:5 aspect ratios.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: ShieldCheck,
    title: 'Register & Verify',
    desc: 'Create your jashu__editz customer account and verify your email address.',
  },
  {
    step: '02',
    icon: Sparkles,
    title: 'Select Plan',
    desc: 'Choose Basic (₹399), Premium (₹599), or Professional (₹699) for your project.',
  },
  {
    step: '03',
    icon: UploadCloud,
    title: 'Upload Raw Footage',
    desc: 'Submit your MP4, MOV, or ZIP footage privately with editing instructions.',
  },
  {
    step: '04',
    icon: Play,
    title: 'Track & Receive',
    desc: 'Monitor your order status live from your private customer dashboard.',
  },
];

export function LandingPage() {
  const [plans, setPlans] = useState<PricingPlanDTO[]>([]);

  useEffect(() => {
    apiRequest<{ plans: PricingPlanDTO[] }>('/api/pricing')
      .then((res) => setPlans(res.plans.slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <div className="bg-[#090909] text-white">
      {/* GRAND HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#022C22]/55 via-[#090909] to-[#090909] pt-14 pb-20 sm:pt-20 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#A1A1AA]/30 bg-[#064E3B]/40 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#F8FAF9]">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                jashu__editz • Create. Edit. Express.
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4rem] font-bold tracking-tight leading-[1.06]">
                <span className="shiny-white-text">Your Vision.</span>{' '}
                <span className="text-white">Our Creative Edge.</span>
              </h1>

              <p className="font-display text-lg sm:text-xl font-medium text-[#E5E7EB] max-w-2xl mx-auto lg:mx-0">
                Premium video editing that transforms ordinary footage into extraordinary content.
              </p>

              <p className="text-sm sm:text-base text-[#A1A1AA] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Professional video editing services designed for creators, influencers, and
                businesses who want their content to stand out.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-1">
                <a
                  href="#services"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl btn-royal-green px-7 py-3.5 text-sm font-semibold"
                >
                  Explore Our Services <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#090909] shadow-lg hover:bg-[#F8FAF9] transition-all"
                >
                  Get Started
                </Link>
              </div>
            </div>

            {/* Grand Cinematic Visual Composition */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="emerald-glass rounded-3xl p-5 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#A1A1AA]/20 pb-3.5 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#A1A1AA]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#047857]" />
                      <span className="ml-2 text-[11px] font-medium text-[#E5E7EB]">
                        jashu__editz • Master Sequence
                      </span>
                    </div>
                    <span className="rounded-md bg-[#064E3B] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      1080p • 60 FPS
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-3.5 items-stretch">
                    {/* 9:16 Reel Preview */}
                    <div className="col-span-7 relative aspect-[9/14] rounded-2xl overflow-hidden border border-[#A1A1AA]/25 bg-gradient-to-br from-[#064E3B] via-[#022C22] to-[#090909] p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white border border-white/25">
                          9:16 REEL
                        </span>
                        <Play className="w-4 h-4 text-white fill-current" />
                      </div>
                      <div className="space-y-2">
                        <div className="h-1 w-10 rounded-full bg-white" />
                        <p className="font-display text-sm font-bold text-white leading-snug">
                          Cinematic Pacing &amp; Visual Storytelling
                        </p>
                        <p className="text-[11px] text-[#E5E7EB]/85">
                          Color Grade • Motion Text • Audio Mix
                        </p>
                      </div>
                    </div>

                    {/* Studio Specs */}
                    <div className="col-span-5 flex flex-col gap-3">
                      <div className="flex-1 rounded-2xl border border-[#A1A1AA]/20 bg-[#171717] p-3.5 flex flex-col justify-between">
                        <Sliders className="w-4 h-4 text-[#047857]" />
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                            Color Grade
                          </p>
                          <p className="text-xs font-semibold text-white mt-0.5">
                            Royal Emerald LUT
                          </p>
                          <div className="mt-2 h-1.5 w-full rounded-full bg-[#090909] overflow-hidden">
                            <div className="h-full w-4/5 rounded-full bg-[#047857]" />
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 rounded-2xl border border-[#A1A1AA]/20 bg-[#171717] p-3.5 flex flex-col justify-between">
                        <Film className="w-4 h-4 text-white" />
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                            Transitions
                          </p>
                          <p className="text-xs font-semibold text-white mt-0.5">
                            Fade • Dissolve • Zoom
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="mt-4 rounded-2xl border border-[#A1A1AA]/20 bg-[#090909] p-3 space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-[#A1A1AA]">
                      <span>TIMELINE</span>
                      <span className="font-mono text-[#E5E7EB]">00:00 — 00:30</span>
                    </div>
                    <div className="h-3 rounded bg-[#064E3B] border border-[#047857] w-full" />
                    <div className="h-2.5 rounded bg-[#E5E7EB]/25 border border-white/20 w-5/6" />
                    <div className="h-2 rounded bg-[#A1A1AA]/30 border border-[#A1A1AA]/30 w-3/4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GLOSSY WHITE SERVICES SECTION (Balanced Light Surface) */}
      <section id="services" className="py-20 sm:py-24 bg-[#F8FAF9] text-[#090909] border-y border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#064E3B] mb-2">
              Our Craft
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#090909]">
              Premium Video Editing Services
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#171717]/80">
              Every project is crafted with precision pacing, balanced sound, and platform-ready
              exports.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.id}
                  className="group glossy-white-card rounded-2xl p-6 transition-all hover:-translate-y-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#064E3B] text-white shadow-md">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="rounded-full border border-[#E5E7EB] bg-[#F8FAF9] px-3 py-1 text-[11px] font-semibold text-[#064E3B]">
                        {service.tag}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#090909]">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#171717]/75 leading-relaxed">
                      {service.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E5E7EB]">
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.id)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064E3B] hover:text-[#047857] transition-colors"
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

      {/* WHY CHOOSE US */}
      <section className="py-20 bg-[#090909] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A1A1AA] mb-2">
              Why jashu__editz
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold shiny-white-text">
              Built for Creators Who Value Quality
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="emerald-glass rounded-2xl p-7 space-y-3">
                  <div className="h-11 w-11 rounded-xl bg-[#064E3B] text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-[#E5E7EB]/80 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING SECTION (3 PAID PLANS) */}
      {plans.length > 0 && (
        <section className="py-20 sm:py-24 bg-[#F8FAF9] text-[#090909] border-y border-[#E5E7EB]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#064E3B] mb-2">
                Transparent Packages
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#090909]">
                Choose Your Editing Plan
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#171717]/75">
                Three clear service packages. Select a plan to place your editing order in your
                private dashboard.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {plans.map((plan) => {
                const isRecommended = plan.name.toLowerCase() === 'premium';
                const price = Math.round(plan.price);
                return (
                  <div
                    key={plan.id}
                    className={`rounded-3xl p-7 flex flex-col justify-between transition-all ${
                      isRecommended
                        ? 'bg-[#022C22] text-white border-2 border-[#047857] shadow-2xl md:-translate-y-2'
                        : 'glossy-white-card text-[#090909]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                        {isRecommended && (
                          <span className="rounded-full bg-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#064E3B]">
                            Recommended
                          </span>
                        )}
                      </div>
                      <div className="mt-4 flex items-baseline gap-1.5">
                        <span className="font-display text-4xl font-bold">₹{price}</span>
                        <span
                          className={`text-xs ${isRecommended ? 'text-[#E5E7EB]' : 'text-[#A1A1AA]'}`}
                        >
                          / {plan.billingPeriod}
                        </span>
                      </div>
                      <p
                        className={`mt-3 text-xs leading-relaxed ${
                          isRecommended ? 'text-[#E5E7EB]' : 'text-[#171717]/75'
                        }`}
                      >
                        {plan.description}
                      </p>
                      <ul
                        className={`mt-6 space-y-2.5 border-t pt-5 ${
                          isRecommended ? 'border-white/15' : 'border-[#E5E7EB]'
                        }`}
                      >
                        {plan.features.slice(0, 4).map((f, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs">
                            <Check
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isRecommended ? 'text-white' : 'text-[#064E3B]'
                              }`}
                            />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      to={`/dashboard?plan=${encodeURIComponent(plan.name)}`}
                      className={`mt-7 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all ${
                        isRecommended
                          ? 'bg-white text-[#064E3B] hover:bg-[#F8FAF9]'
                          : 'btn-royal-green'
                      }`}
                    >
                      Select {plan.name} Plan
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CUSTOMER WORKFLOW */}
      <section className="py-20 bg-[#090909] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A1A1AA] mb-2">
              How It Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold shiny-white-text">
              Simple Customer Workflow
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORKFLOW_STEPS.map((w) => {
              const Icon = w.icon;
              return (
                <div key={w.step} className="emerald-glass rounded-2xl p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-bold text-[#047857]">{w.step}</span>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-display text-base font-bold text-white">{w.title}</h3>
                  <p className="text-xs text-[#E5E7EB]/80 leading-relaxed">{w.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="py-16 bg-[#022C22] border-t border-[#047857]/40">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5E7EB]">
              Start Your Project
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
              Ready to elevate your next Reel or Short?
            </h2>
            <p className="mt-2 text-sm text-[#E5E7EB]/85">
              Call {BUSINESS_CONTACT.phone} or connect on WhatsApp to discuss your project.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={BUSINESS_CONTACT.telHref}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#064E3B] hover:bg-[#F8FAF9]"
            >
              <Phone className="w-4 h-4" /> Call {BUSINESS_CONTACT.phone}
            </a>
            <a
              href={BUSINESS_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-[#064E3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#047857]"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
            <a
              href={BUSINESS_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-[#090909] px-5 py-3 text-sm font-semibold text-white hover:bg-[#171717]"
            >
              <Instagram className="w-4 h-4" /> {BUSINESS_CONTACT.instagramHandle}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
