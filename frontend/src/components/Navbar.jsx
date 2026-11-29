import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
  UserCheck,
  ShieldCheck,
  Store,
} from 'lucide-react';

export default function Navbar({ onOpenCalculator }) {
  const { user, isAuthenticated, logout, demoLogin, role } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const handleDemoClick = async (targetRole) => {
    setDemoMenuOpen(false);
    setMobileMenuOpen(false);
    const res = await demoLogin(targetRole);
    if (res.success) {
      if (targetRole === 'farmer') navigate('/farmer/dashboard');
      else if (targetRole === 'admin') navigate('/admin/dashboard');
      else navigate('/marketplace');
    }
  };

  const getDashboardLink = () => {
    if (role === 'farmer') return '/farmer/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/consumer/dashboard';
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

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => {
              if (location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <div className="w-9 h-9 rounded-[10px] bg-[#176B45] flex items-center justify-center text-white group-hover:bg-[#125537] transition-colors">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight text-[#1F2937] font-['Plus_Jakarta_Sans'] whitespace-nowrap">
                Farm<span className="text-[#176B45]">Connect</span>
              </span>
              <span className="hidden xl:inline-flex items-center text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E9F5EE] text-[#176B45] border border-[#176B45]/15 whitespace-nowrap">
                Direct
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6">
            {navLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-sm font-medium whitespace-nowrap transition-colors ${
                    location.pathname === link.path
                      ? 'text-[#176B45] font-semibold'
                      : 'text-[#64748B] hover:text-[#1F2937]'
                  }`}
                >
                  {link.name}
                </Link>
              ) : (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => scrollToSection(link.sectionId)}
                  className="text-sm font-medium whitespace-nowrap text-[#64748B] hover:text-[#1F2937] transition-colors cursor-pointer"
                >
                  {link.name}
                </button>
              )
            )}

            <button
              type="button"
              onClick={onOpenCalculator}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#F8FAF9] hover:bg-[#E9F5EE] border border-[#E5E7EB] hover:border-[#176B45]/30 text-[#1F2937] hover:text-[#176B45] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Open Margin Comparison Engine"
            >
              <Scale className="w-3.5 h-3.5 text-[#176B45]" />
              <span>Margin Calc</span>
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* 1-Click Evaluator Demo Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setDemoMenuOpen(!demoMenuOpen);
                  setUserDropdown(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-[10px] bg-[#F8FAF9] hover:bg-[#F4F7F5] border border-[#E5E7EB] text-[#1F2937] transition-colors cursor-pointer whitespace-nowrap"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#176B45]" />
                <span className="hidden sm:inline">Demo Access</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {demoMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 rounded-xl bg-white text-[#1F2937] shadow-[0_10px_30px_-6px_rgba(15,23,42,0.12)] border border-[#E5E7EB] py-1.5 z-50"
                  onMouseLeave={() => setDemoMenuOpen(false)}
                >
                  <div className="px-3.5 py-2 border-b border-[#F0F2F0] text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                    1-Click Evaluator Sign In
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDemoClick('farmer')}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-[#F8FAF9] flex items-center justify-between text-xs transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-[#1F2937]">Ramesh Patil</div>
                      <div className="text-[11px] text-[#64748B]">Farmer Portal & Inventory</div>
                    </div>
                    <span className="text-[10px] bg-[#E9F5EE] text-[#176B45] px-2 py-0.5 rounded-full font-semibold">
                      Farmer
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoClick('consumer')}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-[#F8FAF9] flex items-center justify-between text-xs transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-[#1F2937]">Priya Sharma</div>
                      <div className="text-[11px] text-[#64748B]">Consumer Marketplace & Orders</div>
                    </div>
                    <span className="text-[10px] bg-blue-50 text-[#2563EB] px-2 py-0.5 rounded-full font-semibold">
                      Buyer
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoClick('admin')}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-[#F8FAF9] flex items-center justify-between text-xs transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-[#1F2937]">Platform Admin</div>
                      <div className="text-[11px] text-[#64748B]">Verifications & Governance</div>
                    </div>
                    <span className="text-[10px] bg-amber-50 text-[#D97706] px-2 py-0.5 rounded-full font-semibold">
                      Admin
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <Link
              to="/cart"
              className="relative p-2 rounded-[10px] bg-white hover:bg-[#F8FAF9] border border-[#E5E7EB] text-[#1F2937] transition-colors"
              title="View Cart"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#1F2937]" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#176B45] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border-2 border-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Profile / Auth State */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdown(!userDropdown);
                    setDemoMenuOpen(false);
                  }}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-[10px] bg-white hover:bg-[#F8FAF9] border border-[#E5E7EB] text-left transition-colors cursor-pointer"
                >
                  <img
                    src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
                    alt={user?.name}
                    className="w-7 h-7 rounded-lg object-cover border border-[#E5E7EB]"
                  />
                  <div className="hidden lg:block text-xs leading-tight">
                    <div className="font-semibold text-[#1F2937] truncate max-w-[96px]">
                      {user?.name}
                    </div>
                    <div className="text-[10px] text-[#64748B] capitalize">{role}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                </button>

                {userDropdown && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white text-[#1F2937] shadow-[0_10px_30px_-6px_rgba(15,23,42,0.12)] border border-[#E5E7EB] py-1.5 z-50"
                    onMouseLeave={() => setUserDropdown(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-[#F0F2F0]">
                      <p className="text-[11px] text-[#64748B]">Signed in as</p>
                      <p className="text-xs font-bold text-[#1F2937] truncate">{user?.email}</p>
                      <span className="inline-block mt-1.5 text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-[#E9F5EE] text-[#176B45]">
                        {role} Account
                      </span>
                    </div>

                    <Link
                      to={getDashboardLink()}
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#1F2937] hover:bg-[#F8FAF9] font-medium transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#176B45]" />
                      <span>Dashboard</span>
                    </Link>

                    {role === 'farmer' && (
                      <Link
                        to="/farmer/dashboard?tab=products"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#1F2937] transition-colors"
                      >
                        <Sprout className="w-4 h-4 text-[#176B45]" />
                        <span>My Farm Products</span>
                      </Link>
                    )}

                    {role === 'consumer' && (
                      <Link
                        to="/consumer/dashboard?tab=tracking"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#1F2937] transition-colors"
                      >
                        <ShoppingBag className="w-4 h-4 text-[#176B45]" />
                        <span>Track Orders</span>
                      </Link>
                    )}

                    {role === 'admin' && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#1F2937] transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#176B45]" />
                        <span>Verification Queue</span>
                      </Link>
                    )}

                    <div className="border-t border-[#F0F2F0] my-1" />

                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdown(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#DC2626] hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-semibold whitespace-nowrap rounded-[10px] text-[#1F2937] hover:bg-[#F8FAF9] border border-transparent hover:border-[#E5E7EB] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-semibold whitespace-nowrap rounded-[10px] bg-[#176B45] hover:bg-[#125537] text-white transition-colors shadow-xs"
                >
                  Join FarmConnect
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-[10px] border border-[#E5E7EB] text-[#1F2937] hover:bg-[#F8FAF9] cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#E5E7EB] px-4 pt-3 pb-5 space-y-2.5 shadow-lg">
          {isAuthenticated && (
            <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E5E7EB] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
                  alt={user?.name}
                  className="w-9 h-9 rounded-lg object-cover border border-[#E5E7EB]"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-xs text-[#1F2937] truncate">{user?.name}</div>
                  <div className="text-[11px] text-[#64748B] capitalize">{role} Portal</div>
                </div>
              </div>
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-[#176B45] text-white text-xs font-semibold shrink-0"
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
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[#1F2937] hover:bg-[#F8FAF9]"
                >
                  <Store className="w-4 h-4 text-[#176B45]" />
                  {link.name}
                </Link>
              ) : (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => scrollToSection(link.sectionId)}
                  className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#1F2937] cursor-pointer"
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
              onOpenCalculator();
            }}
            className="w-full py-2.5 px-3 text-xs font-semibold bg-[#F8FAF9] border border-[#E5E7EB] text-[#176B45] rounded-[10px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            Middleman Margin Calculator
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
                navigate('/');
              }}
              className="w-full py-2.5 text-center text-xs font-semibold bg-red-50 border border-red-200 text-[#DC2626] rounded-[10px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          ) : (
            <div className="pt-2 border-t border-[#F0F2F0] grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-center text-xs font-semibold bg-white border border-[#E5E7EB] text-[#1F2937] rounded-[10px]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-center text-xs font-semibold bg-[#176B45] text-white rounded-[10px]"
              >
                Join FarmConnect
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
