import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sprout,
  Lock,
  Mail,
  User,
  Phone,
  MapPin,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';
import { useAuth, getDashboardPathByRole } from '../context/AuthContext';
import { Button, Input, Select } from '../components/ui';
import { SHELL_CSS, AUTH_CSS } from '../components/BrandLogo';

const BENEFITS = [
  'Trade directly with verified buyers',
  'Transparent 5-stage order tracking',
  'Fair, transparent market pricing',
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'farmer' ? 'farmer' : 'consumer';

  const [role, setRole] = useState(defaultRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Consumer optional delivery address
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  // Farmer specific
  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [farmSize, setFarmSize] = useState('5');
  const [farmingType, setFarmingType] = useState('Organic Certified');
  const [certificationNo, setCertificationNo] = useState('');

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone.trim() || phoneDigits.length < 7) {
      nextErrors.phone = 'Please provide a valid phone number (at least 7 digits).';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (role === 'farmer') {
      if (!farmName.trim()) {
        nextErrors.farmName = 'Farm name is required.';
      }
      if (!farmLocation.trim()) {
        nextErrors.farmLocation = 'Farm location (city, state) is required.';
      }
      if (!farmSize || Number(farmSize) <= 0) {
        nextErrors.farmSize = 'Farm size must be greater than 0 acres.';
      }
      if (!farmingType.trim()) {
        nextErrors.farmingType = 'Farming method is required.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setLoading(true);
    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      confirm_password: confirmPassword,
      role,
      phone: phone.trim(),
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      ...(role === 'farmer' && {
        farm_name: farmName.trim(),
        farm_location: farmLocation.trim(),
        location: farmLocation.trim(),
        farm_size_acres: parseFloat(farmSize) || 5.0,
        farming_type: farmingType,
        certification_no: certificationNo.trim(),
      }),
    };

    const res = await register(payload);
    setLoading(false);
    if (res.success) {
      navigate(getDashboardPathByRole(res.user.role), { replace: true });
    } else {
      setSubmitError(res.error || 'Registration failed. Please check your details.');
    }
  };

  return (
    <div
      className="fc-shell min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 bg-white"
      style={{ overflowX: 'clip' }}
    >
      <style>{SHELL_CSS + AUTH_CSS}</style>

      {/* Left: editorial panel (desktop) */}
      <aside className="fc-in-left hidden lg:flex lg:col-span-4 relative overflow-hidden bg-[#0E3F2B] text-white">
        <img
          src="https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=1200&q=80"
          alt=""
          className="fc-kenburns absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#0E3F2B]/85" aria-hidden="true" />

        <div className="relative z-10 flex flex-col justify-between w-full p-10 xl:p-12">
          <div className="space-y-7 max-w-md">
            <h2 className="fc-display text-4xl xl:text-5xl leading-[1.02]">
              Grow Better Together
            </h2>
            <ul className="space-y-3.5">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3 text-base text-white/85">
                  <CheckCircle2 className="w-5 h-5 text-[#7FE0B0] shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="fc-swing w-[19rem] self-start">
            <div className="relative bg-white text-[#1F2937] rounded-xl shadow-[0_22px_40px_-18px_rgba(0,0,0,0.5)] pl-9 pr-4 py-4">
              <span className="absolute left-3 top-3.5 w-3 h-3 rounded-full bg-[#0E3F2B] border border-[#CBD5E1]" aria-hidden="true" />
              <div>
                <div className="text-xs font-semibold">Verified FarmConnect Community</div>
                <p className="text-[11px] text-[#64748B] mt-1 leading-snug">
                  Farmers, buyers and fair produce trade in one trusted marketplace
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right: form */}
      <main className="fc-in-right lg:col-span-8 flex items-center justify-center px-4 sm:px-8 py-10 sm:py-14">
        <div className="w-full max-w-2xl space-y-6">
          <div className="space-y-2">
            <h1 className="fc-display text-4xl sm:text-5xl text-[#17261F] leading-[1.02]">
              Create Your FarmConnect Account
            </h1>
            <p className="text-base text-[#64748B] leading-relaxed">
              Register as a Farmer or Consumer to get started
            </p>
          </div>

          {/* Role Selection (Farmer & Consumer only) */}
          <div className="grid grid-cols-2 gap-2.5 p-1.5 bg-[#F4F7F5] rounded-xl border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => {
                setRole('consumer');
                setErrors({});
              }}
              className={`py-3 px-3 rounded-[10px] text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === 'consumer'
                  ? 'bg-white text-[#176B45] shadow-xs border border-[#E5E7EB]'
                  : 'text-[#64748B] hover:text-[#1F2937]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Consumer / Buyer</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('farmer');
                setErrors({});
              }}
              className={`py-3 px-3 rounded-[10px] text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === 'farmer'
                  ? 'bg-[#176B45] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#1F2937]'
              }`}
            >
              <Sprout className="w-4 h-4" />
              <span>Farmer / Producer</span>
            </button>
          </div>

          {submitError && (
            <div
              role="alert"
              className="fc-drop-in p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-[#DC2626]"
            >
              {submitError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                type="text"
                icon={User}
                placeholder="e.g. Aarav Kulkarni"
                value={name}
                error={errors.name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Phone Number"
                type="tel"
                icon={Phone}
                placeholder="+91 98230 00000"
                value={phone}
                error={errors.phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              icon={Mail}
              placeholder="name@example.com"
              value={email}
              error={errors.email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                icon={Lock}
                placeholder="At least 6 characters"
                value={password}
                error={errors.password}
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

              <Input
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                icon={Lock}
                placeholder="Re-enter password"
                value={confirmPassword}
                error={errors.confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-[#94A3B8] hover:text-[#1F2937] p-1 cursor-pointer"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />
            </div>

            {/* Consumer Optional Delivery Address */}
            {role === 'consumer' && (
              <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-3">
                <div className="text-sm font-semibold text-[#1F2937] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#176B45]" />
                  <span>Delivery Address (Optional)</span>
                </div>
                <Input
                  label="Street / Locality"
                  placeholder="Flat / Street (can be added later at checkout)"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input label="City" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
                  <Input label="State" placeholder="State" value={state} onChange={(e) => setState(e.target.value)} />
                  <Input label="Pincode" placeholder="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} />
                </div>
              </div>
            )}

            {/* Farmer Specific Section */}
            {role === 'farmer' && (
              <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-3.5">
                <div className="text-sm font-bold text-[#176B45] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Farm &amp; Cultivation Details</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Input
                    label="Farm Name"
                    placeholder="e.g. Sahyadri Organic Orchards"
                    value={farmName}
                    error={errors.farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                  />
                  <Input
                    label="Farm Location"
                    icon={MapPin}
                    placeholder="e.g. Nashik, Maharashtra"
                    value={farmLocation}
                    error={errors.farmLocation}
                    onChange={(e) => setFarmLocation(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Select
                    label="Farming Method"
                    value={farmingType}
                    error={errors.farmingType}
                    onChange={(e) => setFarmingType(e.target.value)}
                  >
                    <option value="Organic Certified">Organic Certified</option>
                    <option value="Zero Budget Natural">Natural Farming (ZBNF)</option>
                    <option value="Permaculture">Permaculture</option>
                    <option value="Traditional GAP">Traditional GAP</option>
                  </Select>
                  <Input
                    label="Farm Size (Acres)"
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={farmSize}
                    error={errors.farmSize}
                    onChange={(e) => setFarmSize(e.target.value)}
                  />
                </div>

                <Input
                  label="Certification / Registration Number (Optional)"
                  placeholder="e.g. NPOP-IN-2026-1042"
                  value={certificationNo}
                  onChange={(e) => setCertificationNo(e.target.value)}
                />
              </div>
            )}

            <Button type="submit" size="lg" loading={loading} className="w-full group">
              <span>
                {loading
                  ? 'Creating Account...'
                  : `Create ${role === 'farmer' ? 'Farmer' : 'Consumer'} Account`}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
          </form>

          <div className="flex items-center justify-between gap-4 pt-5 border-t border-[#E5E7EB] text-sm text-[#64748B]">
            <span>Already have an account?</span>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-semibold text-[#176B45] hover:underline"
            >
              Sign In <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
