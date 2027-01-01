import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Film, Menu, X, Shield, LogOut, ArrowUpRight } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

export function Navbar() {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleServicesClick = (e: React.MouseEvent) => {
    if (location.pathname === '/') {
      e.preventDefault();
      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
      setMobileOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/10 bg-[#08080d]/85 backdrop-blur-xl shadow-[0_1px_0_0_rgba(255,255,255,0.06)]">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-purple-600 to-blue-600 shadow-lg shadow-violet-600/25 ring-1 ring-white/15 group-hover:scale-105 transition-transform">
            <Film className="h-5 w-5 text-white" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#e6c875] ring-2 ring-[#06060a]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-tight text-white leading-none">
              jashu<span className="text-violet-400">__</span>editz
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#e6c875]/80 mt-1">
              Creative Studio
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
          <Link
            to="/"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/' && location.hash !== '#services'
                ? 'text-white bg-white/[0.06]'
                : 'text-zinc-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            Home
          </Link>
          <Link
            to="/#services"
            onClick={handleServicesClick}
            className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.04] transition-colors"
          >
            Services
          </Link>
          <Link
            to="/pricing"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/pricing'
                ? 'text-white bg-white/[0.06]'
                : 'text-zinc-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            Pricing
          </Link>
          <Link
            to="/contact"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/contact'
                ? 'text-white bg-white/[0.06]'
                : 'text-zinc-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            Contact
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-blue-300 hover:bg-blue-500/10 flex items-center gap-1.5"
            >
              <Shield className="w-4 h-4" /> Admin
            </Link>
          )}
        </nav>

        {/* Right CTA */}
        <div className="flex items-center gap-3">
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 hover:text-white"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          )}
          <Link
            to="/pricing"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-white via-zinc-100 to-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(255,255,255,0.18)] ring-1 ring-white/60 hover:brightness-105 transition-all"
          >
            Get Started <ArrowUpRight className="w-4 h-4" />
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/[0.06]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.06] bg-[#0a0a10] px-4 py-4 space-y-1.5">
          <Link
            to="/"
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.05]"
          >
            Home
          </Link>
          <Link
            to="/#services"
            onClick={handleServicesClick}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.05]"
          >
            Services
          </Link>
          <Link
            to="/pricing"
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.05]"
          >
            Pricing
          </Link>
          <Link
            to="/contact"
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.05]"
          >
            Contact
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-blue-300 hover:bg-white/[0.05]"
            >
              Admin Dashboard
            </Link>
          )}
          <div className="pt-2">
            <Link
              to="/pricing"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-2.5 text-sm font-semibold text-white"
            >
              Get Started <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
