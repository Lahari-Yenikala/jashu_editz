import { Link } from 'react-router-dom';
import { Film, Phone, MessageCircle } from 'lucide-react';
import { BUSINESS_CONTACT } from '@shared/types/index';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#06060a] py-14 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 ring-1 ring-white/15">
                <Film className="h-4 w-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-white">
                jashu<span className="text-violet-400">__</span>editz
              </span>
            </Link>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e6c875]">
              {BUSINESS_CONTACT.tagline}
            </p>
            <p className="text-xs leading-relaxed text-zinc-500">
              A creative video editing studio crafting high-retention Instagram Reels, YouTube
              Shorts, and commercial visuals for creators and brands.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/#services" className="hover:text-white transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-white transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Client / Admin Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Direct Studio Contact
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href={BUSINESS_CONTACT.telHref}
                className="flex items-center gap-2.5 text-zinc-300 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#e6c875]" />
                {BUSINESS_CONTACT.phoneFormatted}
              </a>
              <a
                href={BUSINESS_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-zinc-300 hover:text-emerald-400 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                WhatsApp Studio
              </a>
              <Link
                to="/contact"
                className="inline-block pt-1 text-xs font-semibold text-violet-400 hover:text-violet-300"
              >
                Send Project Enquiry →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} jashu__editz. All rights reserved.</p>
          <p className="text-zinc-400">Create. Edit. Express.</p>
        </div>
      </div>
    </footer>
  );
}
