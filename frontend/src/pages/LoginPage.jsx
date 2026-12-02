import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth, getDashboardPathByRole } from '../context/AuthContext';
import { Button, Input } from '../components/ui';
import { SHELL_CSS, AUTH_CSS } from '../components/BrandLogo';

const PROMISES = [
  '0% broker fee',
  'Verified producers',
  'Live 5-stage order tracking',
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    const res = await login(trimmedEmail, password, rememberMe);
    setLoading(false);

    if (res.success) {
      navigate(getDashboardPathByRole(res.user.role), { replace: true });
    } else {
      setErrorMsg(res.error || 'Invalid email or password.');
    }
  };

  return (
    <div
      className="fc-shell min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 bg-white"
      style={{ overflowX: 'clip' }}
    >
      <style>{SHELL_CSS + AUTH_CSS}</style>

      {/* Left: editorial panel (desktop) */}
      <aside className="fc-in-left hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#0E3F2B] text-white">
        <img
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80"
          alt=""
          className="fc-kenburns absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#0E3F2B]/85" aria-hidden="true" />

        <div className="relative z-10 flex flex-col justify-between w-full p-12 xl:p-16">
          <div className="space-y-8 max-w-md">
            <h2 className="fc-display text-4xl xl:text-5xl leading-[1.02]">
              Connecting Farmers Directly to Consumers
            </h2>
            <ul className="space-y-3.5">
              {PROMISES.map((p) => (
                <li key={p} className="flex items-center gap-3 text-base text-white/85">
                  <CheckCircle2 className="w-5 h-5 text-[#7FE0B0] shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Hanging price tag */}
          <div className="fc-swing w-80 self-start">
            <div className="relative bg-white text-[#1F2937] rounded-xl shadow-[0_22px_40px_-18px_rgba(0,0,0,0.5)] pl-9 pr-4 py-4">
              <span
                className="absolute left-3 top-3.5 w-3 h-3 rounded-full bg-[#0E3F2B] border border-[#CBD5E1]"
                aria-hidden="true"
              />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold">Desi Organic Tomatoes</div>
                  <p className="text-[11px] text-[#64748B] mt-1 leading-snug">
                    100% of ₹28 base price goes directly to farmer
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="fc-display text-2xl text-[#176B45] leading-none">₹28/kg</div>
                  <div className="text-[11px] text-[#94A3B8] line-through mt-1">₹45/kg retail</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right: form */}
      <main className="fc-in-right lg:col-span-7 flex items-center justify-center px-4 sm:px-8 py-12 sm:py-16">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-3">
            <h1 className="fc-display text-4xl sm:text-5xl text-[#17261F] leading-[1.02]">
              Sign In to FarmConnect
            </h1>
            <p className="text-base text-[#64748B] leading-relaxed">
              Enter your registered email and password to access your account
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="fc-drop-in p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-[#DC2626]"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              required
              icon={Mail}
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              required
              icon={Lock}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#94A3B8] hover:text-[#1F2937] p-1 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            <label className="flex items-center gap-2.5 text-sm text-[#64748B] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#CBD5E1] text-[#176B45] focus:ring-[#176B45] accent-[#176B45]"
              />
              <span>Remember me on this device</span>
            </label>

            <Button type="submit" size="lg" loading={loading} className="w-full group">
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
          </form>

          <div className="flex items-center justify-between gap-4 pt-6 border-t border-[#E5E7EB] text-sm text-[#64748B]">
            <span>Don&apos;t have an account yet?</span>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 font-semibold text-[#176B45] hover:underline"
            >
              Create Account <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
