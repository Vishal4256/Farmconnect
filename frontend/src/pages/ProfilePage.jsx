import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, MapPin, ShieldCheck, Sprout, ArrowRight, Save } from 'lucide-react';
import { useAuth, getDashboardPathByRole } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { Card, Input, Button, Badge } from '../components/ui';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, role, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    farm_name: '',
    farm_location: '',
    farming_type: '',
    bio: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        pincode: user.address?.pincode || '',
        farm_name: user.farmer_profile?.farm_name || '',
        farm_location: user.farmer_profile?.farm_location || '',
        farming_type: user.farmer_profile?.farming_type || '',
        bio: user.farmer_profile?.bio || '',
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Full name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        ...(role === 'farmer' && {
          farm_name: form.farm_name.trim(),
          farm_location: form.farm_location.trim(),
          farming_type: form.farming_type.trim(),
          bio: form.bio.trim(),
        }),
      };
      const res = await authAPI.updateProfile(payload);
      if (res.data?.user) {
        updateUser(res.data.user);
      }
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAF9] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Account Profile
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              Manage your personal information and role-specific details
            </p>
          </div>
          <Link to={getDashboardPathByRole(role)}>
            <Button variant="secondary" size="sm">
              <span>Go to Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <Card padding="p-6" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-[#F0F2F0]">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
              alt={user?.name}
              className="w-16 h-16 rounded-xl object-cover border border-[#E5E7EB]"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-[#1F2937]">{user?.name}</h2>
                <Badge variant="brand" className="capitalize">
                  {role}
                </Badge>
                {user?.is_verified && (
                  <Badge variant="success">
                    <ShieldCheck className="w-3 h-3 mr-1 inline" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-xs text-[#64748B] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>{user?.email}</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                icon={User}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                label="Phone Number"
                icon={Phone}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Street Address"
                icon={MapPin}
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
              />
              <Input
                label="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              <Input
                label="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
              <Input
                label="Pincode"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              />
            </div>

            {role === 'farmer' && (
              <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-4">
                <div className="text-xs font-bold text-[#176B45] flex items-center gap-1.5">
                  <Sprout className="w-4 h-4" />
                  <span>Farm Information</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Farm Name"
                    value={form.farm_name}
                    onChange={(e) => setForm({ ...form, farm_name: e.target.value })}
                  />
                  <Input
                    label="Farm Location"
                    value={form.farm_location}
                    onChange={(e) => setForm({ ...form, farm_location: e.target.value })}
                  />
                </div>
                <Input
                  label="Farming Method"
                  value={form.farming_type}
                  onChange={(e) => setForm({ ...form, farming_type: e.target.value })}
                />
                <Input
                  label="Farm Bio"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
