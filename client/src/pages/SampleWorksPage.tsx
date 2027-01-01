import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Loader2, ArrowRight, Instagram, ExternalLink } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { BUSINESS_CONTACT, type SampleWorkDTO } from '@shared/types/index';

export function SampleWorksPage() {
  const [works, setWorks] = useState<SampleWorkDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    apiRequest<{ works: SampleWorkDTO[] }>('/api/showcase/works')
      .then((res) => setWorks(res.works))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...Array.from(new Set(works.map((w) => w.category)))];
  const filtered =
    category === 'All' ? works : works.filter((w) => w.category === category);

  return (
    <div className="bg-[#090909] text-white min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#047857] mb-2">
              Studio Portfolio
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold shiny-white-text">
              Sample Edited Works
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#A1A1AA] max-w-2xl">
              Watch edited Instagram Reels, YouTube Shorts, and promotional videos crafted by
              jashu__editz.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={BUSINESS_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#A1A1AA]/30 bg-[#171717] px-5 py-3 text-sm font-semibold text-white hover:border-[#047857]"
            >
              <Instagram className="w-4 h-4 text-[#047857]" /> View on Instagram ({BUSINESS_CONTACT.instagramHandle})
              <ExternalLink className="w-3.5 h-3.5 text-[#A1A1AA]" />
            </a>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 rounded-xl btn-royal-green px-5 py-3 text-sm font-semibold"
            >
              Book Your Edit <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-[#064E3B] text-white'
                    : 'border border-[#A1A1AA]/20 bg-[#171717] text-[#E5E7EB] hover:border-[#047857]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#047857]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="emerald-glass rounded-3xl p-12 text-center space-y-4">
            <Film className="w-10 h-10 text-[#047857] mx-auto" />
            <h2 className="font-display text-xl font-bold text-white">Watch Edited Works on Instagram</h2>
            <p className="text-sm text-[#A1A1AA] max-w-md mx-auto">
              Explore our latest edited Reels and creative projects directly on Instagram, or check back here for featured studio uploads.
            </p>
            <a
              href={BUSINESS_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl btn-royal-green px-6 py-3 text-sm font-semibold"
            >
              <Instagram className="w-4 h-4" /> Open {BUSINESS_CONTACT.instagramHandle} on Instagram
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((work) => (
              <div
                key={work.id}
                className="emerald-glass rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div className="bg-black aspect-[9/14] sm:aspect-video w-full overflow-hidden">
                  <video
                    src={work.videoUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-contain bg-black"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <span className="inline-block rounded-full bg-[#064E3B] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {work.category}
                  </span>
                  <h2 className="font-display text-lg font-bold text-white">{work.title}</h2>
                  {work.description && (
                    <p className="text-xs text-[#E5E7EB]/80 leading-relaxed">{work.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
