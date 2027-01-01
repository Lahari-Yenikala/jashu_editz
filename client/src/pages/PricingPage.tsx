import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Loader2, Phone, Search, Sparkles } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { BUSINESS_CONTACT, type PricingPlanDTO } from '@shared/types/index';

export function PricingPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<PricingPlanDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiRequest<{ plans: PricingPlanDTO[] }>('/api/pricing')
      .then((res) => setPlans(res.plans))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = plans.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      p.features.some((f) => f.toLowerCase().includes(q))
    );
  });

  const formatPrice = (plan: PricingPlanDTO) => {
    const isFree = plan.name.toLowerCase().includes('free');
    if (plan.price === 0 && !isFree) {
      return 'Contact for Pricing';
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: plan.currency || 'INR',
      maximumFractionDigits: 0,
    }).format(plan.price);
  };

  const handleSelectPlan = (plan: PricingPlanDTO) => {
    if (plan.name.toLowerCase().includes('free')) {
      navigate(user ? '/dashboard' : '/register');
    } else {
      navigate(`/contact?plan=${encodeURIComponent(plan.name)}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-semibold text-violet-300">
          <Sparkles className="w-3.5 h-3.5" /> Flexible Creator Plans
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-white">
          Simple, Transparent Pricing
        </h1>
        <p className="text-sm sm:text-base text-zinc-400">
          Start free and scale your Reels & YouTube Shorts workflow. All plans are managed directly
          by jashu__editz.
        </p>
      </div>

      {/* Search */}
      <div className="max-w-md mx-auto relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search plans or features..."
          className="w-full rounded-xl border border-zinc-800 bg-[#11111a] pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((plan) => {
            const isPro = plan.name.toLowerCase().includes('pro');
            const isFree = plan.name.toLowerCase().includes('free');
            return (
              <div
                key={plan.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                  isPro
                    ? 'border-violet-500 bg-gradient-to-b from-[#17122b] to-[#101018] shadow-2xl shadow-violet-600/15'
                    : 'border-zinc-800 bg-[#11111a]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-white">{plan.name}</h2>
                    {isPro && (
                      <span className="rounded-full bg-violet-600 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-zinc-400 min-h-[36px]">{plan.description}</p>

                  <div className="mt-5 pb-5 border-b border-zinc-800/80">
                    <div className="font-display text-2xl font-bold text-white">
                      {formatPrice(plan)}
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5 capitalize">
                      Billing: {plan.billingPeriod}
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                        <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan)}
                  className={`mt-6 w-full rounded-xl py-2.5 text-sm font-semibold transition-all ${
                    isPro
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:opacity-95'
                      : 'border border-zinc-700 bg-zinc-900 text-white hover:border-violet-500'
                  }`}
                >
                  {isFree ? 'Start Free' : 'Contact to Purchase'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Support Strip */}
      <div className="rounded-2xl border border-zinc-800 bg-[#11111a] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">
            Questions about plans or enterprise limits?
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Call us at {BUSINESS_CONTACT.phone} or submit an enquiry for custom pricing.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={BUSINESS_CONTACT.telHref}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-white hover:border-violet-500"
          >
            <Phone className="w-4 h-4 text-violet-400" /> {BUSINESS_CONTACT.phone}
          </a>
          <Link
            to="/contact"
            className="inline-flex items-center rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
