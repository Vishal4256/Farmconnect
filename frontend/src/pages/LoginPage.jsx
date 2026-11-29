import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, Lock, Mail, ArrowRight, Eye, EyeOff, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Input } from '../components/ui';

export default function LoginPage() {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    const res = await login(email.trim(), password);
    setLoading(false);
    if (res.success) {
      if (res.user.role === 'farmer') navigate('/farmer/dashboard');
      else if (res.user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/marketplace');
    } else {
      setErrorMsg(res.error || 'Invalid email or password.');
    }
  };

  const handleDemoClick = async (role) => {
    setErrorMsg('');
    setLoading(true);
    const res = await demoLogin(role);
    setLoading(false);
    if (res.success) {
      if (role === 'farmer') navigate('/farmer/dashboard');
      else if (role === 'admin') navigate('/admin/dashboard');
      else navigate('/marketplace');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAF9] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-5">
        <Card padding="p-6 sm:p-8" className="space-y-6">
          {/* Brand Header */}
          <div className="text-center space-y-2">
            <div className="w-11 h-11 rounded-[10px] bg-[#176B45] text-white flex items-center justify-center mx-auto">
              <Sprout className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Sign In to FarmConnect
            </h1>
            <p className="text-xs text-[#64748B]">
              Access your farmer, buyer, or platform governance account
            </p>
          </div>

          {/* 1-Click Evaluator Demo Box */}
          <div className="p-3.5 bg-[#F8FAF9] rounded-xl border border-[#E5E7EB] space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#176B45] flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" />
              <span>1-Click Evaluator Demo Access</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoClick('farmer')}
                className="py-2 px-2 rounded-lg bg-white text-[#1F2937] text-xs font-semibold border border-[#E5E7EB] hover:border-[#176B45] hover:text-[#176B45] transition-colors cursor-pointer"
              >
                Farmer
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoClick('consumer')}
                className="py-2 px-2 rounded-lg bg-white text-[#1F2937] text-xs font-semibold border border-[#E5E7EB] hover:border-[#176B45] hover:text-[#176B45] transition-colors cursor-pointer"
              >
                Buyer
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoClick('admin')}
                className="py-2 px-2 rounded-lg bg-white text-[#1F2937] text-xs font-semibold border border-[#E5E7EB] hover:border-[#176B45] hover:text-[#176B45] transition-colors cursor-pointer"
              >
                Admin
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#DC2626]">
              {errorMsg}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              icon={Mail}
              placeholder="name@example.com"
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

            <Button type="submit" size="lg" loading={loading} className="w-full">
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="text-center text-xs text-[#64748B] pt-4 border-t border-[#F0F2F0]">
            Don&apos;t have an account yet?{' '}
            <Link to="/register" className="font-semibold text-[#176B45] hover:underline">
              Create an Account
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
