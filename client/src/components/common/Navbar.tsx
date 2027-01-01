import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Film, Menu, X, Shield, LogOut, LayoutDashboard, ArrowUpRight } from 'lucide-react';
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
    if (location.pathname === '/home') {
      e.preventDefault();
      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
      setMobileOpen(false);
    }
  };

  const handleLogout = async () => {
    const wasAdmin = user?.role === 'admin';
    await logout();
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#A1A1AA]/20 bg-[#090909]/92 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/home" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#047857] via-[#064E3B] to-[#022C22] shadow-lg shadow-[#064E3B]/40 ring-1 ring-white/20 group-hover:scale-105 transition-transform">
            <Film className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-tight text-white leading-none">
              jashu<span className="text-[#047857]">__</span>editz
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA] mt-1">
              Create. Edit. Express.
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
          <Link
            to="/home"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/home'
                ? 'bg-[#064E3B]/35 text-white border border-[#047857]/50'
                : 'text-[#E5E7EB] hover:text-white hover:bg-[#171717]'
            }`}
          >
            Home
          </Link>
          <Link
            to="/home#services"
            onClick={handleServicesClick}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#E5E7EB] hover:text-white hover:bg-[#171717] transition-colors"
          >
            Services
          </Link>
          <Link
            to="/pricing"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/pricing'
                ? 'bg-[#064E3B]/35 text-white border border-[#047857]/50'
                : 'text-[#E5E7EB] hover:text-white hover:bg-[#171717]'
            }`}
          >
            Pricing
          </Link>
          <Link
            to="/works"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/works'
                ? 'bg-[#064E3B]/35 text-white border border-[#047857]/50'
                : 'text-[#E5E7EB] hover:text-white hover:bg-[#171717]'
            }`}
          >
            Sample Works
          </Link>
          <Link
            to="/reviews"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/reviews'
                ? 'bg-[#064E3B]/35 text-white border border-[#047857]/50'
                : 'text-[#E5E7EB] hover:text-white hover:bg-[#171717]'
            }`}
          >
            Reviews
          </Link>
          <Link
            to="/contact"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/contact'
                ? 'bg-[#064E3B]/35 text-white border border-[#047857]/50'
                : 'text-[#E5E7EB] hover:text-white hover:bg-[#171717]'
            }`}
          >
            Contact
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-[#E5E7EB] hover:bg-[#064E3B]/40 flex items-center gap-1.5"
            >
              <Shield className="w-4 h-4 text-[#047857]" /> Admin
            </Link>
          )}
        </nav>

        {/* Right-side CTA */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl btn-royal-green px-4 py-2.5 text-sm font-semibold"
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-[#A1A1AA]/25 bg-[#171717] px-3.5 py-2.5 text-xs font-medium text-[#E5E7EB] hover:text-white hover:border-white/40"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </>
          ) : (
            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl btn-royal-green px-5 py-2.5 text-sm font-semibold"
            >
              Customer Login <ArrowUpRight className="w-4 h-4" />
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg text-[#E5E7EB] hover:text-white hover:bg-[#171717]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#A1A1AA]/20 bg-[#090909] px-4 py-4 space-y-1.5">
          <Link
            to="/home"
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E5E7EB] hover:bg-[#171717]"
          >
            Home
          </Link>
          <Link
            to="/home#services"
            onClick={handleServicesClick}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E5E7EB] hover:bg-[#171717]"
          >
            Services
          </Link>
          <Link
            to="/pricing"
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E5E7EB] hover:bg-[#171717]"
          >
            Pricing
          </Link>
          <Link
            to="/works"
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E5E7EB] hover:bg-[#171717]"
          >
            Sample Works
          </Link>
          <Link
            to="/reviews"
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E5E7EB] hover:bg-[#171717]"
          >
            Reviews
          </Link>
          <Link
            to="/contact"
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E5E7EB] hover:bg-[#171717]"
          >
            Contact
          </Link>
          {user ? (
            <>
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white bg-[#064E3B]/40"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#A1A1AA] hover:bg-[#171717]"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="pt-2">
              <Link
                to="/"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl btn-royal-green py-2.5 text-sm font-semibold"
              >
                Customer Login <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
