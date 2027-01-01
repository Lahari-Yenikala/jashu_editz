import { Link } from 'react-router-dom';
import { Film, Phone, MessageCircle, Instagram } from 'lucide-react';
import { BUSINESS_CONTACT } from '@shared/types/index';

export function Footer() {
  return (
    <footer className="border-t border-[#A1A1AA]/20 bg-[#090909] py-14 text-[#A1A1AA]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Link to="/home" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#047857] to-[#022C22] ring-1 ring-white/20">
                <Film className="h-4 w-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-white">
                jashu<span className="text-[#047857]">__</span>editz
              </span>
            </Link>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5E7EB]">
              {BUSINESS_CONTACT.tagline}
            </p>
            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              Luxury video editing studio crafting Instagram Reels, YouTube Shorts, and promotional
              content for creators, influencers, and businesses.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/home" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/home#services" className="hover:text-white transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-white transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/works" className="hover:text-white transition-colors">
                  Sample Works
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-white transition-colors">
                  Reviews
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
              Client Portal &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Customer Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Create Account
                </Link>
              </li>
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
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Direct Studio Contact
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href={BUSINESS_CONTACT.telHref}
                className="flex items-center gap-2.5 text-[#E5E7EB] hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#047857]" />
                {BUSINESS_CONTACT.phoneFormatted}
              </a>
              <a
                href={BUSINESS_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-[#E5E7EB] hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#047857]" />
                WhatsApp Support
              </a>
              <a
                href={BUSINESS_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-[#E5E7EB] hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#047857]" />
                Instagram ({BUSINESS_CONTACT.instagramHandle})
              </a>
              <Link
                to="/contact"
                className="inline-block pt-1 text-xs font-semibold text-[#E5E7EB] underline hover:text-white"
              >
                Submit Project Enquiry →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[#A1A1AA]/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A1A1AA]">
          <p>© {new Date().getFullYear()} jashu__editz. All rights reserved.</p>
          <p className="text-[#E5E7EB]">Create. Edit. Express.</p>
        </div>
      </div>
    </footer>
  );
}
