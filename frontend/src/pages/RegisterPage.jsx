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
} from 'lucide-react';
import { useAuth, getDashboardPathByRole } from '../context/AuthContext';
import { Button, Card, Input, Select } from '../components/ui';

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
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAF9] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full space-y-5">
        <Card padding="p-6 sm:p-8" className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-11 h-11 rounded-[10px] bg-[#176B45] text-white flex items-center justify-center mx-auto">
              <Sprout className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Create Your FarmConnect Account
            </h1>
            <p className="text-xs text-[#64748B]">
              Register as a Farmer or Consumer to get started
            </p>
          </div>

          {/* Role Selection (Farmer & Consumer only) */}
          <div className="grid grid-cols-2 gap-2.5 p-1 bg-[#F4F7F5] rounded-xl border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => {
                setRole('consumer');
                setErrors({});
              }}
              className={`py-2.5 px-3 rounded-[10px] text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === 'consumer'
                  ? 'bg-white text-[#176B45] shadow-xs border border-[#E5E7EB]'
                  : 'text-[#64748B] hover:text-[#1F2937]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Consumer / Buyer</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('farmer');
                setErrors({});
              }}
              className={`py-2.5 px-3 rounded-[10px] text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === 'farmer'
                  ? 'bg-[#176B45] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#1F2937]'
              }`}
            >
              <Sprout className="w-3.5 h-3.5" />
              <span>Farmer / Producer</span>
            </button>
          </div>

          {submitError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#DC2626]">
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
                <div className="text-xs font-semibold text-[#1F2937] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#176B45]" />
                  <span>Delivery Address (Optional)</span>
                </div>
                <Input
                  label="Street / Locality"
                  placeholder="Flat / Street (can be added later at checkout)"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="City"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                  <Input
                    label="State"
                    placeholder="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                  <Input
                    label="Pincode"
                    placeholder="Pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Farmer Specific Section */}
            {role === 'farmer' && (
              <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-3.5">
                <div className="text-xs font-bold text-[#176B45] flex items-center gap-1.5">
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

            <Button type="submit" size="lg" loading={loading} className="w-full">
              <span>
                {loading
                  ? 'Creating Account...'
                  : `Create ${role === 'farmer' ? 'Farmer' : 'Consumer'} Account`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="text-center text-xs text-[#64748B] pt-4 border-t border-[#F0F2F0]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#176B45] hover:underline">
              Sign In
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
