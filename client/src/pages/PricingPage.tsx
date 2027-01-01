import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2, MessageCircle, Phone, Sparkles } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { BUSINESS_CONTACT, type PricingPlanDTO } from '@shared/types/index';

function buildWhatsAppPlanUrl(planName: string, price: number) {
  const text = `Hello, I am interested in the ${planName} video editing plan priced at ₹${price}. Please share the details.`;
  return `https://wa.me/91${BUSINESS_CONTACT.phone}?text=${encodeURIComponent(text)}`;
}

export function PricingPage() {
  const { user } = useAuthStore();
  const [plans, setPlans] = useState<PricingPlanDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ plans: PricingPlanDTO[] }>('/api/pricing')
      .then((res) => setPlans(res.plans.slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#090909] text-white min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A1A1AA]/30 bg-[#064E3B]/40 px-4 py-1 text-xs font-semibold text-[#F8FAF9]">
            <Sparkles className="w-3.5 h-3.5" /> Video Editing Service Packages
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold shiny-white-text">
            Simple, Transparent Pricing
          </h1>
          <p className="text-sm sm:text-base text-[#A1A1AA]">
            Select a plan to submit your raw footage in your customer dashboard, or order directly
            via WhatsApp.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-[#047857]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 max-w-5xl mx-auto items-stretch">
            {plans.map((plan) => {
              const isRecommended = plan.name.toLowerCase() === 'premium';
              const roundedPrice = Math.round(plan.price);
              return (
                <div
                  key={plan.id}
                  className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all ${
                    isRecommended
                      ? 'bg-[#022C22] text-white border-2 border-[#047857] shadow-2xl md:-translate-y-2'
                      : 'glossy-white-card text-[#090909]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-2xl font-bold">{plan.name}</h2>
                      {isRecommended && (
                        <span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#064E3B]">
                          Recommended
                        </span>
                      )}
                    </div>

                    <p
                      className={`mt-2.5 text-xs leading-relaxed min-h-[40px] ${
                        isRecommended ? 'text-[#E5E7EB]' : 'text-[#171717]/75'
                      }`}
                    >
                      {plan.description}
                    </p>

                    <div
                      className={`mt-6 pb-6 border-b flex items-baseline gap-2 ${
                        isRecommended ? 'border-white/15' : 'border-[#E5E7EB]'
                      }`}
                    >
                      <span className="font-display text-4xl font-bold">₹{roundedPrice}</span>
                      <span
                        className={`text-xs ${isRecommended ? 'text-[#E5E7EB]' : 'text-[#A1A1AA]'}`}
                      >
                        / {plan.billingPeriod}
                      </span>
                    </div>

                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isRecommended ? 'text-white' : 'text-[#064E3B]'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 space-y-2.5">
                    <Link
                      to={
                        user
                          ? `/dashboard?plan=${encodeURIComponent(plan.name)}`
                          : `/?plan=${encodeURIComponent(plan.name)}`
                      }
                      className={`w-full inline-flex items-center justify-center rounded-xl py-3 text-sm font-semibold transition-all ${
                        isRecommended
                          ? 'bg-white text-[#064E3B] hover:bg-[#F8FAF9]'
                          : 'btn-royal-green'
                      }`}
                    >
                      Select {plan.name} Plan
                    </Link>
                    <a
                      href={buildWhatsAppPlanUrl(plan.name, roundedPrice)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                        isRecommended
                          ? 'border-white/25 text-white hover:bg-white/10'
                          : 'border-[#E5E7EB] text-[#090909] hover:border-[#064E3B]'
                      }`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Order via WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Direct Support Strip */}
        <div className="max-w-5xl mx-auto emerald-glass rounded-3xl p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Need a custom multi-video package?
            </h3>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Call {BUSINESS_CONTACT.phoneFormatted} or submit a custom quote request.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={BUSINESS_CONTACT.telHref}
              className="inline-flex items-center gap-2 rounded-xl border border-[#A1A1AA]/30 px-4 py-2.5 text-sm font-semibold text-white hover:border-white"
            >
              <Phone className="w-4 h-4 text-[#047857]" /> {BUSINESS_CONTACT.phone}
            </a>
            <Link to="/contact" className="inline-flex items-center rounded-xl btn-royal-green px-5 py-2.5 text-sm font-semibold">
              Get a Custom Quote
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
