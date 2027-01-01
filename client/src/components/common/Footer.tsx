import { Link } from 'react-router-dom';
import { Film, Phone, MessageCircle } from 'lucide-react';
import { BUSINESS_CONTACT } from '@shared/types/index';

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-[#07070b] py-12 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-500">
                <Film className="h-4 w-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-white">
                jashu<span className="text-violet-400">__</span>editz
              </span>
            </Link>
            <p className="text-sm font-medium text-violet-300">{BUSINESS_CONTACT.tagline}</p>
            <p className="text-xs leading-relaxed text-zinc-500">
              Professional online short-form video editing platform built for Instagram Reels,
              YouTube Shorts, and modern creators.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-white transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/ai-assistant" className="hover:text-white transition-colors">
                  AI Assistant
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-white transition-colors">
                  Pricing Plans
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Legal & Account</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Register
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Contact Support</h3>
            <div className="space-y-2.5 text-sm">
              <a
                href={BUSINESS_CONTACT.telHref}
                className="flex items-center gap-2 text-zinc-300 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-violet-400" />
                {BUSINESS_CONTACT.phone}
              </a>
              <a
                href={BUSINESS_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-zinc-300 hover:text-emerald-400 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                WhatsApp Support
              </a>
              <Link
                to="/contact"
                className="inline-block mt-1 text-xs font-semibold text-violet-400 hover:text-violet-300"
              >
                Open Contact Form →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-zinc-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} jashu__editz. All rights reserved.</p>
          <p>Create. Edit. Express.</p>
        </div>
      </div>
    </footer>
  );
}
