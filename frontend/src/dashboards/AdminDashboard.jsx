import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  ShieldCheck,
  ShoppingBag,
  Check,
  X,
  Search,
  LayoutDashboard,
  Sprout,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Tractor,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  DashboardLayout,
  Card,
  CardHeader,
  Badge,
  Button,
  Input,
  EmptyState,
  DashboardSkeleton,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeaderCell,
  TableCell,
} from '../components/ui';
import toast from 'react-hot-toast';

const PAGE_SIZE = 8;

const ORDER_BADGE_MAP = {
  delivered: 'success',
  shipped: 'info',
  preparing: 'warning',
  accepted: 'brand',
  placed: 'neutral',
  cancelled: 'error',
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [users, setUsers] = useState([]);
  const [platformOrders, setPlatformOrders] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [searchUser, setSearchUser] = useState('');
  const [searchOrder, setSearchOrder] = useState('');
  const [searchProduct, setSearchProduct] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [verificationNotes, setVerificationNotes] = useState(
    'Verified organic credentials and land ownership records.'
  );

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [dashRes, usersRes, ordRes, prodRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsers({ role: userRoleFilter !== 'All' ? userRoleFilter : undefined }),
        adminAPI.getOrders(),
        adminAPI.getProducts(),
      ]);
      setDashboardData(dashRes.data);
      setUsers(usersRes.data || []);
      setPlatformOrders(ordRes.data || []);
      setAllProducts(prodRes.data || []);
      setUserPage(1);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load administration portal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [userRoleFilter]);

  const handleVerifyFarmer = async (farmerId, action) => {
    try {
      await adminAPI.verifyFarmer(farmerId, action, verificationNotes);
      toast.success(`Farmer verification ${action === 'approve' ? 'Approved' : 'Rejected'}!`);
      loadAdminData();
    } catch (err) {
      toast.error('Failed to update verification status.');
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await adminAPI.updateUserStatus(userId, newStatus);
      toast.success(`Account status changed to ${newStatus}`);
      loadAdminData();
    } catch (err) {
      toast.error('Failed to change user status.');
    }
  };

  const handleModerateProduct = async (prodId) => {
    if (!window.confirm('Are you sure you want to moderate and remove this crop listing?')) return;
    try {
      await adminAPI.deleteProduct(prodId);
      toast.success('Crop removed from marketplace.');
      loadAdminData();
    } catch (err) {
      toast.error('Failed to moderate crop.');
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (activeTab === 'farmers' && u.role !== 'farmer') return false;
      const q = searchUser.toLowerCase();
      return (
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)
      );
    });
  }, [users, searchUser, activeTab]);

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const paginatedUsers = useMemo(() => {
    const start = (userPage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, userPage]);

  const filteredOrders = useMemo(() => {
    const q = searchOrder.toLowerCase();
    return platformOrders.filter(
      (o) =>
        !q ||
        o.order_number?.toLowerCase().includes(q) ||
        o.consumer_name?.toLowerCase().includes(q) ||
        o.farmer_name?.toLowerCase().includes(q)
    );
  }, [platformOrders, searchOrder]);

  const filteredProducts = useMemo(() => {
    const q = searchProduct.toLowerCase();
    return allProducts.filter(
      (p) =>
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.farmer_name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }, [allProducts, searchProduct]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const stats = dashboardData?.stats || {};
  const farmersList = users.filter((u) => u.role === 'farmer');
  const pendingFarmers = farmersList.filter((u) => !u.is_verified);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'verification', label: 'Farmer Verification', icon: ShieldCheck, count: pendingFarmers.length },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
    { id: 'farmers', label: 'Farmers', icon: Tractor, count: farmersList.length },
    { id: 'products', label: 'Products', icon: Sprout, count: allProducts.length },
    { id: 'orders', label: 'Orders & Transactions', icon: ShoppingBag, count: platformOrders.length },
  ];

  return (
    <DashboardLayout
      portalTitle="Admin Console"
      portalSubtitle={`Platform Governance & Accreditation • Signed in as ${user?.name || 'Admin'}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab);
        setUserPage(1);
      }}
      sidebarHeader={
        <div className="space-y-1">
          <Badge variant="warning">Governance Level 1</Badge>
          <div className="text-xs font-bold text-[#1F2937] pt-1">{user?.name || 'Platform Admin'}</div>
          <div className="text-[11px] text-[#64748B] truncate">{user?.email}</div>
        </div>
      }
      sidebarFooter={
        <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-[#64748B]">Verified Farmers</span>
            <span className="font-bold text-[#16A34A]">
              {farmersList.filter((u) => u.is_verified).length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Pending Audits</span>
            <span className="font-bold text-[#D97706]">{pendingFarmers.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Platform GMV</span>
            <span className="font-bold text-[#1F2937]">₹{stats.platform_gmv || 0}</span>
          </div>
        </div>
      }
      headerActions={
        <Button variant="secondary" size="sm" onClick={loadAdminData}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </Button>
      }
    >
      {/* Top 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <Card padding="p-4">
          <div className="text-[11px] font-medium text-[#64748B]">Total Users</div>
          <div className="text-xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-1">
            {stats.total_users || users.length}
          </div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-medium text-[#64748B]">Total Farmers</div>
          <div className="text-xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-1">
            {stats.total_farmers || farmersList.length}
          </div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-medium text-[#64748B]">Consumers</div>
          <div className="text-xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-1">
            {stats.total_consumers || 0}
          </div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-medium text-[#64748B]">Products</div>
          <div className="text-xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-1">
            {stats.total_products || allProducts.length}
          </div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-medium text-[#64748B]">Total Orders</div>
          <div className="text-xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-1">
            {stats.total_orders || platformOrders.length}
          </div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-medium text-[#64748B]">Platform GMV</div>
          <div className="text-xl font-bold text-[#176B45] font-['Plus_Jakarta_Sans'] mt-1">
            ₹{stats.platform_gmv || 0}
          </div>
        </Card>
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <Card className="space-y-4">
            <CardHeader
              title="Farmer Verification Queue"
              subtitle="Review landholding records and organic certificates for producer accreditation."
              action={<Badge variant="warning">{pendingFarmers.length} pending</Badge>}
            />

            {pendingFarmers.length > 0 ? (
              <div className="space-y-3">
                {pendingFarmers.map((f) => (
                  <div
                    key={f.id || f._id}
                    className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          f.avatar ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${f.name}`
                        }
                        alt={f.name}
                        className="w-11 h-11 rounded-xl object-cover border border-amber-200"
                      />
                      <div>
                        <div className="font-bold text-sm text-[#1F2937]">{f.name}</div>
                        <div className="text-xs text-[#64748B]">
                          {f.farmer_profile?.farm_name || 'Agro Farm'} •{' '}
                          {f.farmer_profile?.farm_location || f.address?.location_str || 'India'}
                        </div>
                        <div className="text-[11px] text-[#D97706] font-medium mt-0.5">
                          Cert: {f.farmer_profile?.certification_no || 'Pending Upload'} •{' '}
                          {f.farmer_profile?.farming_type || 'Natural Farming'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleVerifyFarmer(f.id || f._id, 'approve')}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </Button>
                      <Button
                        variant="dangerOutline"
                        size="sm"
                        onClick={() => handleVerifyFarmer(f.id || f._id, 'reject')}
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-[#E9F5EE] border border-[#176B45]/15 text-xs font-semibold text-[#176B45]">
                All registered farmers have been audited and verified.
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Platform Gross Merchandise Volume (GMV)"
              subtitle="Monthly marketplace transaction volume across all direct farm orders"
              action={
                <Badge variant="brand">
                  Middleman Saved: ₹{stats.total_middleman_savings || 0}
                </Badge>
              }
            />
            <div className="h-64 w-full pt-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData?.growth_chart || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F0" vertical={false} />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    formatter={(v) => [`₹${v}`, 'GMV']}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #E5E7EB', fontSize: '12px' }}
                  />
                  <Bar dataKey="gmv" fill="#176B45" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* TAB: FARMER VERIFICATION */}
      {activeTab === 'verification' && (
        <Card className="space-y-5">
          <CardHeader
            title="Farmer Verification & Accreditation"
            subtitle="Inspect soil health and NPOP certification records and approve or revoke verified status."
          />

          <div className="max-w-lg">
            <Input
              label="Verification Audit Note"
              value={verificationNotes}
              onChange={(e) => setVerificationNotes(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            {farmersList.map((f) => (
              <div
                key={f.id || f._id}
                className="p-4 rounded-xl border border-[#E5E7EB] bg-white flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={
                      f.avatar ||
                      `https://api.dicebear.com/7.x/initials/svg?seed=${f.name}`
                    }
                    alt={f.name}
                    className="w-11 h-11 rounded-xl object-cover border border-[#E5E7EB]"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1F2937]">{f.name}</span>
                      {f.is_verified ? (
                        <Badge variant="success">Verified</Badge>
                      ) : (
                        <Badge variant="warning">Audit Pending</Badge>
                      )}
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {f.farmer_profile?.farm_name} • {f.farmer_profile?.farm_location}
                    </div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">
                      Cert No: <strong className="text-[#1F2937]">{f.farmer_profile?.certification_no || 'Pending Upload'}</strong> ({f.farmer_profile?.farming_type || 'Organic'})
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!f.is_verified ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleVerifyFarmer(f.id || f._id, 'approve')}
                      >
                        Approve Accreditation
                      </Button>
                      <Button
                        variant="dangerOutline"
                        size="sm"
                        onClick={() => handleVerifyFarmer(f.id || f._id, 'reject')}
                      >
                        Reject
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleVerifyFarmer(f.id || f._id, 'reject')}
                    >
                      Revoke Badge
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* TAB: USERS OR FARMERS DIRECTORY */}
      {(activeTab === 'users' || activeTab === 'farmers') && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                {activeTab === 'farmers' ? 'Registered Farmers' : 'User Directory'} ({filteredUsers.length})
              </h2>
              <p className="text-xs text-[#64748B]">
                Search accounts, filter by role, and moderate platform access.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={searchUser}
                  onChange={(e) => {
                    setSearchUser(e.target.value);
                    setUserPage(1);
                  }}
                  className="pl-8 pr-3 py-2 rounded-[10px] border border-[#E5E7EB] bg-white text-xs text-[#1F2937] focus:outline-none focus:border-[#176B45] w-52"
                />
              </div>

              {activeTab === 'users' && (
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3 py-2 rounded-[10px] border border-[#E5E7EB] bg-white text-xs text-[#1F2937] cursor-pointer"
                >
                  <option value="All">All Roles</option>
                  <option value="farmer">Farmers</option>
                  <option value="consumer">Consumers</option>
                  <option value="admin">Admins</option>
                </select>
              )}
            </div>
          </div>

          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>User</TableHeaderCell>
                <TableHeaderCell>Role</TableHeaderCell>
                <TableHeaderCell>Location</TableHeaderCell>
                <TableHeaderCell>Verification</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="text-right">Action</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {paginatedUsers.map((u) => (
                <TableRow key={u.id || u._id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <img
                        src={
                          u.avatar ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${u.name}`
                        }
                        alt={u.name}
                        className="w-8 h-8 rounded-full object-cover border border-[#E5E7EB]"
                      />
                      <div>
                        <div className="font-semibold text-[#1F2937]">{u.name}</div>
                        <div className="text-[11px] text-[#64748B]">{u.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="capitalize font-medium text-[#1F2937]">{u.role}</span>
                  </TableCell>
                  <TableCell className="text-[#64748B]">
                    {u.address?.location_str || u.address?.city || 'India'}
                  </TableCell>
                  <TableCell>
                    {u.is_verified ? (
                      <Badge variant="success">Verified</Badge>
                    ) : (
                      <Badge variant="neutral">Unverified</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={u.status === 'suspended' ? 'error' : 'brand'}>
                      {u.status || 'active'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleUserStatus(u.id || u._id, u.status || 'active')}
                      className={`text-xs font-semibold hover:underline cursor-pointer ${
                        u.status === 'suspended' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                      }`}
                    >
                      {u.status === 'suspended' ? 'Activate' : 'Suspend'}
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {totalUserPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>
                Page <strong className="text-[#1F2937]">{userPage}</strong> of {totalUserPages}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="xs"
                  disabled={userPage === 1}
                  onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  disabled={userPage === totalUserPages}
                  onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: ORDERS & TRANSACTIONS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Orders &amp; Transactions ({filteredOrders.length})
              </h2>
              <p className="text-xs text-[#64748B]">
                Monitor platform orders, payment methods, and middleman savings.
              </p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search order #, buyer, farmer..."
                value={searchOrder}
                onChange={(e) => setSearchOrder(e.target.value)}
                className="pl-8 pr-3 py-2 rounded-[10px] border border-[#E5E7EB] bg-white text-xs text-[#1F2937] focus:outline-none focus:border-[#176B45] w-56"
              />
            </div>
          </div>

          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Order ID</TableHeaderCell>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell>Buyer</TableHeaderCell>
                <TableHeaderCell>Farmer</TableHeaderCell>
                <TableHeaderCell>Payment</TableHeaderCell>
                <TableHeaderCell>Total</TableHeaderCell>
                <TableHeaderCell>Saved</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {filteredOrders.map((ord) => (
                <TableRow key={ord.id || ord._id}>
                  <TableCell className="font-bold text-[#176B45]">#{ord.order_number}</TableCell>
                  <TableCell className="text-[#64748B]">
                    {new Date(ord.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-medium text-[#1F2937]">{ord.consumer_name}</TableCell>
                  <TableCell className="text-[#64748B]">{ord.farmer_name}</TableCell>
                  <TableCell className="text-[#64748B]">{ord.payment_method || 'UPI'}</TableCell>
                  <TableCell className="font-bold text-[#1F2937]">₹{ord.total_amount}</TableCell>
                  <TableCell className="font-semibold text-[#16A34A]">
                    ₹{ord.consumer_savings}
                  </TableCell>
                  <TableCell>
                    <Badge variant={ORDER_BADGE_MAP[ord.status] || 'neutral'}>{ord.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* TAB: PRODUCTS MODERATION */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Marketplace Products Moderation ({filteredProducts.length})
              </h2>
              <p className="text-xs text-[#64748B]">
                Audit active listings across all farmers and remove non-compliant items.
              </p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search crop, category, farmer..."
                value={searchProduct}
                onChange={(e) => setSearchProduct(e.target.value)}
                className="pl-8 pr-3 py-2 rounded-[10px] border border-[#E5E7EB] bg-white text-xs text-[#1F2937] focus:outline-none focus:border-[#176B45] w-56"
              />
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>Product</TableHeaderCell>
                  <TableHeaderCell>Farmer</TableHeaderCell>
                  <TableHeaderCell>Category</TableHeaderCell>
                  <TableHeaderCell>Direct Price</TableHeaderCell>
                  <TableHeaderCell>Stock</TableHeaderCell>
                  <TableHeaderCell className="text-right">Action</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {filteredProducts.map((p) => {
                  const img =
                    (p.images && p.images[0]) ||
                    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=200&q=80';
                  return (
                    <TableRow key={p.id || p._id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <img
                            src={img}
                            alt={p.title}
                            className="w-9 h-9 rounded-lg object-cover border border-[#E5E7EB]"
                          />
                          <span className="font-semibold text-[#1F2937]">{p.title}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-[#64748B]">{p.farmer_name}</TableCell>
                      <TableCell>
                        <Badge variant="brand">{p.category}</Badge>
                      </TableCell>
                      <TableCell className="font-bold text-[#176B45]">
                        ₹{p.price_per_unit}/{p.unit}
                      </TableCell>
                      <TableCell className="text-[#1F2937]">
                        {p.available_stock} {p.unit}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="dangerOutline"
                          size="xs"
                          onClick={() => handleModerateProduct(p.id || p._id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Sprout}
              title="No matching products"
              description="Try clearing your search query to inspect all marketplace listings."
            />
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
