import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sprout,
  Lock,
  Mail,
  User,
  Phone,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Input, Select } from '../components/ui';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'farmer' ? 'farmer' : 'consumer';

  const [role, setRole] = useState(defaultRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Pune');
  const [state, setState] = useState('Maharashtra');

  // Farmer specific
  const [farmName, setFarmName] = useState('');
  const [farmSize, setFarmSize] = useState('8.5');
  const [farmingType, setFarmingType] = useState('Organic Certified');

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
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (!phone.trim()) {
      nextErrors.phone = 'Please provide a contact phone number.';
    }
    if (!city.trim()) {
      nextErrors.city = 'City is required.';
    }
    if (!state.trim()) {
      nextErrors.state = 'State is required.';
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
      email: email.trim(),
      password,
      role,
      phone: phone.trim(),
      city: city.trim(),
      state: state.trim(),
      location: `${city.trim()}, ${state.trim()}`,
      street: 'Main Road',
      pincode: '411001',
      ...(role === 'farmer' && {
        farm_name: farmName.trim() || `${name.trim()}'s Agro Farm`,
        farm_size_acres: parseFloat(farmSize) || 5.0,
        farming_type: farmingType,
        is_verified: true,
      }),
    };

    const res = await register(payload);
    setLoading(false);
    if (res.success) {
      if (role === 'farmer') navigate('/farmer/dashboard');
      else navigate('/marketplace');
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
              Select your role to start buying or selling farm produce directly
            </p>
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-2.5 p-1 bg-[#F4F7F5] rounded-xl border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setRole('consumer')}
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
              onClick={() => setRole('farmer')}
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
                placeholder="e.g. Ramesh Patil"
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

            <Input
              label="Create Password"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="City / District"
                value={city}
                error={errors.city}
                onChange={(e) => setCity(e.target.value)}
              />
              <Input
                label="State"
                value={state}
                error={errors.state}
                onChange={(e) => setState(e.target.value)}
              />
            </div>

            {/* Farmer Specific Section */}
            {role === 'farmer' && (
              <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-3.5">
                <div className="text-xs font-bold text-[#176B45] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Farm &amp; Verification Details</span>
                </div>

                <Input
                  label="Farm / Estate Name"
                  placeholder="e.g. Sahyadri Organic Orchards"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Input
                    label="Farm Size (Acres)"
                    type="number"
                    step="0.5"
                    value={farmSize}
                    onChange={(e) => setFarmSize(e.target.value)}
                  />
                  <Select
                    label="Farming Method"
                    value={farmingType}
                    onChange={(e) => setFarmingType(e.target.value)}
                  >
                    <option value="Organic Certified">Organic Certified</option>
                    <option value="Zero Budget Natural">Natural Farming (ZBNF)</option>
                    <option value="Permaculture">Permaculture</option>
                    <option value="Traditional GAP">Traditional GAP</option>
                  </Select>
                </div>
              </div>
            )}

            <Button type="submit" size="lg" loading={loading} className="w-full">
              <span>
                {loading
                  ? 'Creating Account...'
                  : `Register as ${role === 'farmer' ? 'Farmer Producer' : 'Direct Consumer'}`}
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
