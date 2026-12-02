import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, getDashboardPathByRole } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  Sprout,
  ShoppingBag,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Menu,
  X,
  Scale,
  User,
  ShieldCheck,
  Store,
} from 'lucide-react';
import BrandLogo, { SHELL_CSS } from './BrandLogo';

const SPY_IDS = ['how-it-works', 'impact', 'price-transparency'];

export default function Navbar({ onOpenCalculator }) {
  const { user, isAuthenticated, logout, role } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const dropdownRef = useRef(null);

  const getDashboardLink = () => getDashboardPathByRole(role);

  const handleLogout = async () => {
    setUserDropdown(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const scrollToSection = (sectionId) => {
    setMobileMenuOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  const navLinks = [
    { name: 'Marketplace', path: '/marketplace', isRoute: true },
    { name: 'How It Works', sectionId: 'how-it-works' },
    { name: 'Economics', sectionId: 'impact' },
    { name: 'Price Calculator', sectionId: 'price-transparency' },
  ];

  /* Scroll state: header shadow + which homepage section is in view */
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > 8);
      if (location.pathname !== '/') {
        setActiveSection(null);
        return;
      }
      let current = null;
      SPY_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= 140 && r.bottom > 140) current = id;
      });
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [location.pathname]);

  /* Close menus on route change */
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdown(false);
  }, [location.pathname]);

  /* Close the profile dropdown on outside click / Escape */
  useEffect(() => {
    if (!userDropdown) return undefined;
    const onDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setUserDropdown(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setUserDropdown(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [userDropdown]);

  const isActive = (link) =>
    link.isRoute ? location.pathname.startsWith(link.path) : activeSection === link.sectionId;

  const linkClass = (active) =>
    `group relative inline-flex items-center h-16 px-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
      active ? 'text-[#176B45]' : 'text-[#475569] hover:text-[#17261F]'
    }`;

  const underline = (active) => (
    <span
      aria-hidden="true"
      className={`absolute left-3 right-3 bottom-0 h-0.5 bg-[#176B45] origin-left transition-transform duration-300 ${
        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
      }`}
    />
  );

  const controlBase =
    'h-10 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F8FAF9] text-[#17261F] transition-colors';

  return (
    <header
      className={`fc-shell sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b transition-shadow duration-300 ${
        scrolled ? 'border-[#E5E7EB] shadow-[0_8px_24px_-16px_rgba(15,23,42,0.25)]' : 'border-[#E5E7EB]'
      }`}
    >
      <style>{SHELL_CSS}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Three zones: logo | centered nav | controls */}
        <div className="flex items-center justify-between h-16 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          {/* Left: logo */}
          <div className="flex items-center justify-self-start">
            <BrandLogo
              onClick={() => {
                if (location.pathname === '/') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            />
          </div>

          {/* Center: desktop navigation */}
          <nav className="hidden lg:flex items-stretch" aria-label="Primary">
            {navLinks.map((link) => {
              const active = isActive(link);
              return link.isRoute ? (
                <Link key={link.name} to={link.path} className={linkClass(active)}>
                  {link.name}
                  {underline(active)}
                </Link>
              ) : (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => scrollToSection(link.sectionId)}
                  className={linkClass(active)}
                >
                  {link.name}
                  {underline(active)}
                </button>
              );
            })}
          </nav>

          {/* Right: controls */}
          <div className="flex items-center justify-end gap-2 justify-self-end">
            {/* Margin calculator */}
            <button
              type="button"
              onClick={() => onOpenCalculator && onOpenCalculator()}
              title="Open Margin Comparison Engine"
              aria-label="Open Margin Calculator"
              className="hidden lg:inline-flex items-center justify-center gap-2 h-10 w-10 xl:w-auto xl:px-3.5 rounded-xl bg-[#E9F5EE] text-[#176B45] border border-[#176B45]/20 hover:bg-[#176B45] hover:text-white hover:border-[#176B45] text-sm font-semibold transition-colors cursor-pointer shrink-0"
            >
              <Scale className="w-4 h-4" />
              <span className="hidden xl:inline whitespace-nowrap">Margin Calc</span>
            </button>

            {/* Cart (guests and consumers) */}
            {(!isAuthenticated || role === 'consumer') && (
              <Link
                to="/cart"
                className={`relative inline-flex items-center justify-center w-10 ${controlBase}`}
                title="View Cart"
                aria-label="Shopping Cart"
              >
                <ShoppingBag className="w-[18px] h-[18px]" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#176B45] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Profile / auth */}
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdown(!userDropdown)}
                  aria-haspopup="menu"
                  aria-expanded={userDropdown}
                  className={`flex items-center gap-2 pl-1 pr-2.5 text-left cursor-pointer ${controlBase}`}
                >
                  <img
                    src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
                    alt={user?.name}
                    className="w-8 h-8 rounded-[10px] object-cover border border-[#E5E7EB]"
                  />
                  <div className="hidden xl:block text-xs leading-tight">
                    <div className="font-semibold text-[#17261F] truncate max-w-[110px]">{user?.name}</div>
                    <div className="text-[11px] text-[#64748B] capitalize">{role}</div>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-200 ${
                      userDropdown ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {userDropdown && (
                  <div
                    role="menu"
                    className="fc-drop-in absolute right-0 mt-2 w-60 origin-top-right rounded-2xl bg-white text-[#1F2937] shadow-[0_18px_40px_-12px_rgba(15,23,42,0.25)] border border-[#E5E7EB] py-1.5 z-50"
                  >
                    <div className="px-4 py-3 border-b border-[#F0F2F0]">
                      <p className="text-[11px] text-[#64748B]">Signed in as</p>
                      <p className="text-sm font-bold text-[#17261F] truncate">{user?.name}</p>
                      <p className="text-xs text-[#64748B] truncate">{user?.email}</p>
                      <span className="inline-block mt-2 text-[11px] font-semibold capitalize px-2.5 py-0.5 rounded-full bg-[#E9F5EE] text-[#176B45]">
                        {role} account
                      </span>
                    </div>

                    <Link
                      to={getDashboardLink()}
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#17261F] hover:bg-[#F8FAF9] font-medium transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#176B45]" />
                      <span>Dashboard</span>
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#17261F] transition-colors"
                    >
                      <User className="w-4 h-4 text-[#176B45]" />
                      <span>Profile</span>
                    </Link>

                    {role === 'farmer' && (
                      <Link
                        to="/farmer/dashboard?tab=products"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#17261F] transition-colors"
                      >
                        <Sprout className="w-4 h-4 text-[#176B45]" />
                        <span>My Farm Products</span>
                      </Link>
                    )}

                    {role === 'consumer' && (
                      <Link
                        to="/consumer/dashboard?tab=tracking"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#17261F] transition-colors"
                      >
                        <ShoppingBag className="w-4 h-4 text-[#176B45]" />
                        <span>Track Orders</span>
                      </Link>
                    )}

                    {role === 'admin' && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#17261F] transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#176B45]" />
                        <span>Verification Queue</span>
                      </Link>
                    )}

                    <div className="border-t border-[#F0F2F0] my-1" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="inline-flex items-center h-10 px-3.5 text-sm font-semibold whitespace-nowrap rounded-xl text-[#17261F] hover:bg-[#F8FAF9] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center h-10 px-4 text-sm font-semibold whitespace-nowrap rounded-xl bg-[#176B45] hover:bg-[#125537] text-white transition-colors"
                >
                  Create Account
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden inline-flex items-center justify-center w-10 cursor-pointer ${controlBase}`}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fc-drop-in lg:hidden bg-white border-t border-[#E5E7EB] px-4 pt-4 pb-6 space-y-3 shadow-lg">
          {isAuthenticated && (
            <div className="p-3 bg-[#F8FAF9] rounded-2xl border border-[#E5E7EB] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
                  alt={user?.name}
                  className="w-10 h-10 rounded-xl object-cover border border-[#E5E7EB]"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[#17261F] truncate">{user?.name}</div>
                  <div className="text-xs text-[#64748B] capitalize">{role} Portal</div>
                </div>
              </div>
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-[#176B45] text-white text-xs font-semibold shrink-0"
              >
                Dashboard
              </Link>
            </div>
          )}

          <div className="space-y-1">
            {navLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-3 rounded-xl text-base font-medium text-[#17261F] hover:bg-[#F8FAF9]"
                >
                  <Store className="w-4 h-4 text-[#176B45]" />
                  {link.name}
                </Link>
              ) : (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => scrollToSection(link.sectionId)}
                  className={`block w-full text-left px-3 py-3 rounded-xl text-base font-medium hover:bg-[#F8FAF9] cursor-pointer ${
                    activeSection === link.sectionId ? 'text-[#176B45]' : 'text-[#475569]'
                  }`}
                >
                  {link.name}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (onOpenCalculator) onOpenCalculator();
            }}
            className="w-full h-11 px-3 text-sm font-semibold bg-[#E9F5EE] border border-[#176B45]/20 text-[#176B45] rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            Middleman Margin Calculator
          </button>

          {isAuthenticated ? (
            <div className="space-y-2">
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full h-11 text-center text-sm font-semibold bg-white border border-[#E5E7EB] text-[#17261F] rounded-xl flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4 text-[#176B45]" />
                <span>Profile</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full h-11 text-center text-sm font-semibold bg-red-50 border border-red-200 text-[#DC2626] rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-[#F0F2F0] grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="h-11 flex items-center justify-center text-sm font-semibold bg-white border border-[#E5E7EB] text-[#17261F] rounded-xl"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="h-11 flex items-center justify-center text-sm font-semibold bg-[#176B45] text-white rounded-xl"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}