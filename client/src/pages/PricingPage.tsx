import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2, MessageCircle, Phone, Sparkles } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { BUSINESS_CONTACT, type PricingPlanDTO } from '@shared/types/index';

function buildWhatsAppPlanUrl(planName: string, price: number) {
  const text = `Hello, I am interested in the ${planName} video editing plan priced at ₹${price}. Please share the details.`;
  return `https://wa.me/91${BUSINESS_CONTACT.phone}?text=${encodeURIComponent(text)}`;
}

export function PricingPage() {
  const [plans, setPlans] = useState<PricingPlanDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ plans: PricingPlanDTO[] }>('/api/pricing')
      .then((res) => setPlans(res.plans.slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#e6c875]/30 bg-[#e6c875]/[0.07] px-4 py-1 text-xs font-semibold text-[#e6c875]">
          <Sparkles className="w-3.5 h-3.5" /> Video Editing Service Packages
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold pearl-gradient">
          Simple, Transparent Pricing
        </h1>
        <p className="text-sm sm:text-base text-zinc-400">
          Select a package that fits your content goals and connect directly with our studio on
          WhatsApp to get started.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 max-w-5xl mx-auto items-stretch">
          {plans.map((plan) => {
            const isRecommended = plan.name.toLowerCase() === 'premium';
            const roundedPrice = Math.round(plan.price);
            return (
              <div
                key={plan.id}
                className={`rounded-3xl border p-7 sm:p-8 flex flex-col justify-between transition-all ${
                  isRecommended
                    ? 'border-white/40 bg-gradient-to-b from-[#231f36] via-[#14141e] to-[#0a0a10] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_25px_55px_-18px_rgba(124,58,237,0.3)] md:-translate-y-2'
                    : 'ash-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-2xl font-bold text-white">{plan.name}</h2>
                    {isRecommended && (
                      <span className="rounded-full bg-[#e6c875] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-black">
                        Recommended
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-xs text-zinc-400 leading-relaxed min-h-[40px]">
                    {plan.description}
                  </p>

                  <div className="mt-6 pb-6 border-b border-white/[0.08] flex items-baseline gap-2">
                    <span className="font-display text-4xl font-bold text-white">
                      ₹{roundedPrice}
                    </span>
                    <span className="text-xs text-zinc-400">/ {plan.billingPeriod}</span>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-200">
                        <Check className="w-4 h-4 text-[#e6c875] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-2.5">
                  <a
                    href={buildWhatsAppPlanUrl(plan.name, roundedPrice)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all ${
                      isRecommended
                        ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 text-white shadow-lg shadow-violet-600/25 hover:brightness-110'
                        : 'border border-white/15 bg-white/[0.04] text-white hover:border-[#e6c875]/60'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" /> Order {plan.name} on WhatsApp
                  </a>
                  <Link
                    to={`/contact?service=${encodeURIComponent(`${plan.name} Plan (₹${roundedPrice})`)}`}
                    className="w-full inline-flex items-center justify-center rounded-xl py-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
                  >
                    Or send an enquiry form →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Direct Support Strip */}
      <div className="max-w-5xl mx-auto rounded-3xl border border-white/10 luxury-glass p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">
            Need a custom multi-video package?
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Call {BUSINESS_CONTACT.phoneFormatted} or submit a custom quote request.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={BUSINESS_CONTACT.telHref}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:border-[#e6c875]/60"
          >
            <Phone className="w-4 h-4 text-[#e6c875]" /> {BUSINESS_CONTACT.phone}
          </a>
          <Link
            to="/contact"
            className="inline-flex items-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
          >
            Get a Custom Quote
          </Link>
        </div>
      </div>
    </div>
  );
}
