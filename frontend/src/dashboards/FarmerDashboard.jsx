import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sprout,
  ShoppingBag,
  PlusCircle,
  DollarSign,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Trash2,
  Edit,
  Check,
  BarChart3,
  LayoutDashboard,
  Settings,
  RefreshCw,
  Building2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { farmerAPI, productsAPI, ordersAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  DashboardLayout,
  Card,
  CardHeader,
  Badge,
  Button,
  Input,
  Select,
  Textarea,
  Modal,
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

const EMPTY_PRODUCT_FORM = {
  title: '',
  category: 'Fresh Vegetables',
  price_per_unit: '',
  market_price: '',
  available_stock: '',
  unit: 'kg',
  harvest_date: new Date().toISOString().split('T')[0],
  expiry_days: 7,
  is_organic: true,
  image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
  description: '',
};

const ORDER_BADGE_MAP = {
  delivered: 'success',
  shipped: 'info',
  preparing: 'warning',
  accepted: 'brand',
  placed: 'neutral',
  cancelled: 'error',
};

export default function FarmerDashboard() {
  const { user, updateUser } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';

  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);
  const [dashboardData, setDashboardData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  // Settings / Farm Profile form
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    farm_name: '',
    farm_location: '',
    farming_type: 'Organic Certified',
    certification_no: '',
    bio: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, prodRes, ordRes, analyticsRes] = await Promise.all([
        farmerAPI.getDashboard(),
        farmerAPI.getProducts(),
        farmerAPI.getOrders(),
        farmerAPI.getAnalytics(),
      ]);
      setDashboardData(dashRes.data);
      setProducts(prodRes.data || []);
      setOrders(ordRes.data || []);
      setAnalyticsData(analyticsRes.data);

      const prof = dashRes.data?.profile || {};
      setProfileForm({
        name: user?.name || '',
        phone: user?.phone || '',
        farm_name: prof.farm_name || `${user?.name || 'Farmer'}'s Farm`,
        farm_location: prof.farm_location || user?.address?.location_str || '',
        farming_type: prof.farming_type || 'Organic Certified',
        certification_no: prof.certification_no || 'NPOP/MH/2024/78219',
        bio: prof.bio || '',
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to load farmer operations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      harvest_date: new Date().toISOString().split('T')[0],
    });
    setProductModalOpen(true);
  };

  const handleOpenEditModal = (p) => {
    setEditingProduct(p);
    setProductForm({
      title: p.title || '',
      category: p.category || 'Fresh Vegetables',
      price_per_unit: p.price_per_unit || '',
      market_price: p.market_price || '',
      available_stock: p.available_stock || '',
      unit: p.unit || 'kg',
      harvest_date: p.harvest_date || '',
      expiry_days: p.expiry_days || 7,
      is_organic: !!p.is_organic,
      image: (p.images && p.images[0]) || '',
      description: p.description || '',
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.title || !productForm.price_per_unit) {
      toast.error('Please enter crop title and direct selling price.');
      return;
    }

    setSavingProduct(true);
    try {
      if (editingProduct) {
        await productsAPI.update(editingProduct.id || editingProduct._id, productForm);
        toast.success(`'${productForm.title}' updated successfully!`);
      } else {
        await productsAPI.create(productForm);
        toast.success(`'${productForm.title}' published to marketplace!`);
      }
      setProductModalOpen(false);
      setEditingProduct(null);
      setProductForm(EMPTY_PRODUCT_FORM);
      if (activeTab === 'add-product') setActiveTab('products');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to remove this listing from the marketplace?')) return;
    try {
      await productsAPI.delete(id);
      toast.success('Crop listing removed.');
      loadData();
    } catch (err) {
      toast.error('Failed to delete crop.');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus, `Farmer updated status to ${newStatus}`);
      toast.success(`Order updated to ${newStatus.toUpperCase()}`);
      loadData();
    } catch (err) {
      toast.error('Failed to update order status.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authAPI.updateProfile(profileForm);
      if (res.data?.user) updateUser(res.data.user);
      toast.success('Farm profile updated successfully.');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not update farm profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const stats = dashboardData?.stats || {};
  const profile = dashboardData?.profile || {};

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'My Products', icon: Sprout, count: products.length },
    { id: 'add-product', label: 'Add Product', icon: PlusCircle },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: orders.length },
    { id: 'earnings', label: 'Earnings & Analytics', icon: BarChart3 },
    { id: 'verification', label: 'Verification & Farm', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderProductFormFields = () => (
    <div className="space-y-4">
      <Input
        label="Product Title"
        required
        placeholder="e.g. Fresh Red Vine Tomatoes"
        value={productForm.title}
        onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Category"
          value={productForm.category}
          onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
        >
          <option value="Fresh Vegetables">Fresh Vegetables</option>
          <option value="Farm Fresh Fruits">Farm Fresh Fruits</option>
          <option value="Grains & Pulses">Grains & Pulses</option>
          <option value="Dairy & Farm Eggs">Dairy & Farm Eggs</option>
          <option value="Herbs & Spices">Herbs & Spices</option>
          <option value="Organic Specials">Organic Specials</option>
        </Select>

        <Select
          label="Unit"
          value={productForm.unit}
          onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
        >
          <option value="kg">per kg</option>
          <option value="bunch">per bunch</option>
          <option value="box">per box</option>
          <option value="litre">per litre</option>
          <option value="jar">per jar</option>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Direct Price (₹)"
          type="number"
          step="0.5"
          required
          placeholder="28"
          value={productForm.price_per_unit}
          onChange={(e) => {
            const val = e.target.value;
            setProductForm({
              ...productForm,
              price_per_unit: val,
              market_price: val ? Math.round(Number(val) * 1.38) : '',
            });
          }}
        />
        <Input
          label="Traditional Retail (₹)"
          type="number"
          step="0.5"
          placeholder="45"
          value={productForm.market_price}
          onChange={(e) => setProductForm({ ...productForm, market_price: e.target.value })}
        />
        <Input
          label="Available Stock"
          type="number"
          required
          placeholder="150"
          value={productForm.available_stock}
          onChange={(e) => setProductForm({ ...productForm, available_stock: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <Input
          label="Product Image URL"
          type="url"
          placeholder="https://images.unsplash.com/..."
          value={productForm.image}
          onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
        />
        {productForm.image && (
          <div className="flex items-center gap-3 p-2 rounded-lg border border-[#E5E7EB] bg-[#F8FAF9]">
            <img
              src={productForm.image}
              alt="Preview"
              className="w-10 h-10 rounded-md object-cover border border-[#E5E7EB]"
            />
            <span className="text-xs text-[#64748B] truncate">Live image preview</span>
          </div>
        )}
      </div>

      <Textarea
        label="Harvest Description & Cultivation Practice"
        rows={3}
        placeholder="Mention soil health, zero synthetic spray, and harvest freshness..."
        value={productForm.description}
        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
      />

      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F2937] cursor-pointer">
        <input
          type="checkbox"
          checked={productForm.is_organic}
          onChange={(e) => setProductForm({ ...productForm, is_organic: e.target.checked })}
          className="w-4 h-4 accent-[#176B45] rounded cursor-pointer"
        />
        <span>Certified Organic / Naturally Cultivated</span>
      </label>
    </div>
  );

  return (
    <DashboardLayout
      portalTitle="Farmer Portal"
      portalSubtitle={`Welcome back, ${user?.name} • ${profile.farm_name || 'Verified Farm Partner'}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => {
        if (id === 'add-product') {
          setEditingProduct(null);
          setProductForm({
            ...EMPTY_PRODUCT_FORM,
            harvest_date: new Date().toISOString().split('T')[0],
          });
        }
        setActiveTab(id);
      }}
      sidebarHeader={
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
              alt={user?.name}
              className="w-11 h-11 rounded-xl object-cover border border-[#E5E7EB]"
            />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#176B45] text-white flex items-center justify-center border-2 border-white">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#1F2937] truncate">
              {profile.farm_name || `${user?.name}'s Farm`}
            </div>
            <div className="text-[11px] text-[#64748B] truncate">
              {profile.farm_location || 'Maharashtra'}
            </div>
            <div className="mt-1">
              {stats.verification_status === 'approved' ? (
                <Badge variant="brand">Verified Producer</Badge>
              ) : (
                <Badge variant="warning">Pending Review</Badge>
              )}
            </div>
          </div>
        </div>
      }
      sidebarFooter={
        <Button onClick={handleOpenAddModal} size="sm" className="w-full">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add New Product</span>
        </Button>
      }
      headerActions={
        <Button onClick={handleOpenAddModal} size="sm">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Product</span>
        </Button>
      }
    >
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Direct Harvest Earnings</span>
            <div className="w-8 h-8 rounded-lg bg-[#E9F5EE] text-[#176B45] flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-2">
            ₹{stats.total_earnings || 0}
          </div>
          <div className="text-[11px] text-[#16A34A] font-medium mt-1">
            100% direct farmer payouts
          </div>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Total Orders</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-2">
            {stats.total_sales_count || orders.length}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">
            {stats.delivered_orders || 0} delivered successfully
          </div>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Active Crop Listings</span>
            <div className="w-8 h-8 rounded-lg bg-[#E9F5EE] text-[#176B45] flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-2">
            {stats.active_products || products.length}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">
            Live in consumer marketplace
          </div>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Pending Dispatch</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#D97706] font-['Plus_Jakarta_Sans'] mt-2">
            {stats.pending_orders || 0}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">
            Awaiting harvest &amp; dispatch
          </div>
        </Card>
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Direct Farm Sales Progression"
              subtitle="Monthly revenue without intermediary commission deductions"
              action={<Badge variant="brand">Live Telemetry</Badge>}
            />
            <div className="h-68 w-full pt-5">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboardData?.monthly_chart || []}>
                  <defs>
                    <linearGradient id="farmRevGreen" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#176B45" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#176B45" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F0" vertical={false} />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip
                    formatter={(val) => [`₹${val}`, 'Farmer Revenue']}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#176B45"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#farmRevGreen)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Recent Orders */}
            <Card className="xl:col-span-7" padding="p-0 overflow-hidden">
              <div className="px-6 py-4 border-b border-[#F0F2F0] flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  Recent Consumer Orders
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
                >
                  View all ({orders.length}) →
                </button>
              </div>
              {orders.length > 0 ? (
                <div className="divide-y divide-[#F0F2F0]">
                  {orders.slice(0, 5).map((ord) => (
                    <div
                      key={ord.id || ord._id}
                      className="px-6 py-3.5 flex items-center justify-between gap-3 text-xs hover:bg-[#F8FAF9]"
                    >
                      <div>
                        <div className="font-bold text-[#1F2937]">#{ord.order_number}</div>
                        <div className="text-[#64748B]">
                          {ord.consumer_name} • {ord.items?.length || 1} items
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="font-bold text-[#1F2937]">₹{ord.farmer_earnings}</div>
                        <Badge variant={ORDER_BADGE_MAP[ord.status] || 'neutral'}>
                          {ord.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center text-xs text-[#64748B]">
                  No orders received yet.
                </div>
              )}
            </Card>

            {/* Stock & Product Performance */}
            <Card className="xl:col-span-5" padding="p-0 overflow-hidden">
              <div className="px-6 py-4 border-b border-[#F0F2F0] flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  Product Performance &amp; Stock
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
                >
                  Manage →
                </button>
              </div>
              <div className="divide-y divide-[#F0F2F0]">
                {products.slice(0, 5).map((p) => {
                  const img =
                    (p.images && p.images[0]) ||
                    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=200&q=80';
                  return (
                    <div key={p.id || p._id} className="px-5 py-3 flex items-center gap-3">
                      <img
                        src={img}
                        alt={p.title}
                        className="w-10 h-10 rounded-lg object-cover border border-[#E5E7EB] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-xs text-[#1F2937] truncate">
                          {p.title}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          ₹{p.price_per_unit}/{p.unit} • {p.available_stock} {p.unit} left
                        </div>
                      </div>
                      <Badge variant="brand">{p.sales_count || 0} sold</Badge>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB: MY PRODUCTS (Enterprise Data Table) */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                My Products &amp; Inventory ({products.length})
              </h2>
              <p className="text-xs text-[#64748B]">
                Update direct farm prices, monitor available stock, or publish new harvest lots.
              </p>
            </div>
            <Button size="sm" onClick={handleOpenAddModal}>
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Harvest Crop</span>
            </Button>
          </div>

          {products.length > 0 ? (
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>Product</TableHeaderCell>
                  <TableHeaderCell>Category</TableHeaderCell>
                  <TableHeaderCell>Direct Price</TableHeaderCell>
                  <TableHeaderCell>Stock</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {products.map((p) => {
                  const image =
                    (p.images && p.images[0]) ||
                    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=200&q=80';
                  const inStock = Number(p.available_stock || 0) > 0;
                  return (
                    <TableRow key={p.id || p._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={image}
                            alt={p.title}
                            className="w-10 h-10 rounded-lg object-cover border border-[#E5E7EB] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-[#1F2937] truncate max-w-[220px]">
                              {p.title}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {p.is_organic ? 'Certified Organic' : 'Conventional'}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-[#64748B]">{p.category}</span>
                      </TableCell>
                      <TableCell>
                        <div className="font-bold text-[#176B45]">
                          ₹{p.price_per_unit}/{p.unit}
                        </div>
                        <div className="text-[11px] text-[#94A3B8] line-through">
                          ₹{p.market_price}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-[#1F2937]">
                          {p.available_stock} {p.unit}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={inStock ? 'success' : 'error'}>
                          {inStock ? 'Active' : 'Out of Stock'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="xs"
                            onClick={() => handleOpenEditModal(p)}
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="dangerOutline"
                            size="xs"
                            onClick={() => handleDeleteProduct(p.id || p._id)}
                            aria-label={`Delete ${p.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              title="No products published yet"
              description="Publish your first fresh harvest listing so consumers can order directly from your farm."
              action={
                <Button size="sm" onClick={handleOpenAddModal}>
                  Publish First Product
                </Button>
              }
            />
          )}
        </div>
      )}

      {/* TAB: ADD PRODUCT */}
      {activeTab === 'add-product' && (
        <Card className="max-w-3xl">
          <CardHeader
            title="Publish New Farm Harvest"
            subtitle="Create a direct listing with honest farm-gate pricing and live stock."
          />
          <form onSubmit={handleSaveProduct} className="pt-5 space-y-5">
            {renderProductFormFields()}
            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#F0F2F0]">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setActiveTab('products')}
              >
                Cancel
              </Button>
              <Button type="submit" loading={savingProduct}>
                Publish Listing
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* TAB: ORDERS */}
      {activeTab === 'orders' && (
        <Card padding="p-6" className="space-y-5">
          <CardHeader
            title={`Farm Orders & Dispatch (${orders.length})`}
            subtitle="Accept incoming direct orders and step them through harvesting and delivery."
            action={
              <Button variant="secondary" size="sm" onClick={loadData}>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </Button>
            }
          />

          {orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord.id || ord._id}
                  className="p-5 rounded-xl border border-[#E5E7EB] bg-white space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F0F2F0]">
                    <div>
                      <span className="text-sm font-bold text-[#1F2937]">
                        Order #{ord.order_number}
                      </span>
                      <span className="text-xs text-[#64748B] ml-2">
                        {new Date(ord.created_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[#64748B]">
                        Payout:{' '}
                        <strong className="text-sm text-[#176B45]">₹{ord.farmer_earnings}</strong>
                      </span>
                      <Badge variant={ORDER_BADGE_MAP[ord.status] || 'neutral'}>
                        {ord.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="font-semibold text-[#1F2937] mb-1.5">Items Ordered</div>
                      <ul className="space-y-1 text-[#64748B]">
                        {ord.items?.map((it, idx) => (
                          <li key={idx} className="flex justify-between">
                            <span>
                              {it.quantity} {it.unit} × {it.title}
                            </span>
                            <span className="font-semibold text-[#1F2937]">₹{it.subtotal}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="font-semibold text-[#1F2937] mb-1.5">
                        Buyer &amp; Destination
                      </div>
                      <p className="font-medium text-[#1F2937]">{ord.consumer_name}</p>
                      <p className="text-[#64748B] mt-0.5">
                        {ord.delivery_address?.street}, {ord.delivery_address?.city},{' '}
                        {ord.delivery_address?.state} - {ord.delivery_address?.pincode}
                      </p>
                      <p className="text-[#64748B] mt-0.5">
                        Phone: {ord.delivery_address?.phone || ord.consumer_phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F0F2F0]">
                    {ord.status === 'placed' && (
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOrderStatus(ord.id || ord._id, 'accepted')}
                      >
                        Accept Order
                      </Button>
                    )}
                    {ord.status === 'accepted' && (
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOrderStatus(ord.id || ord._id, 'preparing')}
                      >
                        Mark Preparing &amp; Packing
                      </Button>
                    )}
                    {ord.status === 'preparing' && (
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOrderStatus(ord.id || ord._id, 'shipped')}
                      >
                        Dispatch Order
                      </Button>
                    )}
                    {ord.status === 'shipped' && (
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOrderStatus(ord.id || ord._id, 'delivered')}
                      >
                        Confirm Delivery &amp; Settle
                      </Button>
                    )}
                    {ord.status === 'delivered' && (
                      <span className="text-xs font-semibold text-[#16A34A] flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Delivered &amp; Settled
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ShoppingBag}
              title="No incoming orders yet"
              description="Orders placed by buyers for your farm products will appear here for fulfillment."
            />
          )}
        </Card>
      )}

      {/* TAB: EARNINGS & ANALYTICS */}
      {activeTab === 'earnings' && (
        <div className="space-y-6">
          <Card className="space-y-6">
            <CardHeader
              title="Farm Economics & Price Gap Analytics"
              subtitle="Compare your direct farm price against traditional mandi retail benchmarks."
            />

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-3">
                Direct Price vs Traditional Mandi Price
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData?.price_comparisons || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F0" vertical={false} />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      formatter={(v) => [`₹${v}`, '']}
                      contentStyle={{ borderRadius: '10px', border: '1px solid #E5E7EB', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="direct_price" name="Your Direct Price (₹)" fill="#176B45" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="middleman_mandi_price" name="Traditional Mandi (₹)" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pt-5 border-t border-[#F0F2F0]">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-3">
                Volume Distribution by Category
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {analyticsData?.category_data?.map((cat, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB]"
                  >
                    <div className="text-xs text-[#64748B] font-medium">{cat.name}</div>
                    <div className="text-xl font-bold text-[#1F2937] mt-1 font-['Plus_Jakarta_Sans']">
                      {cat.value} Units Sold
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* TAB: VERIFICATION & FARM PROFILE */}
      {activeTab === 'verification' && (
        <Card className="space-y-6">
          <CardHeader
            title="Verification & Accreditation Credentials"
            subtitle="Land registry records, organic certificates, and linked payout bank details."
            action={
              stats.verification_status === 'approved' ? (
                <Badge variant="success">Approved &amp; Verified</Badge>
              ) : (
                <Badge variant="warning">Pending Verification</Badge>
              )
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="p-5 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-[#1F2937]">
                <Sprout className="w-4 h-4 text-[#176B45]" />
                <span>Land &amp; Soil Accreditation</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F0F2F0]">
                <span className="text-[#64748B]">Farm Name</span>
                <span className="font-semibold text-[#1F2937]">{profile.farm_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F0F2F0]">
                <span className="text-[#64748B]">Total Acreage</span>
                <span className="font-semibold text-[#1F2937]">{profile.farm_size_acres} Acres</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F0F2F0]">
                <span className="text-[#64748B]">Farming Method</span>
                <span className="font-semibold text-[#1F2937]">{profile.farming_type}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F0F2F0]">
                <span className="text-[#64748B]">Certificate Reg No.</span>
                <span className="font-semibold text-[#176B45]">
                  {profile.certification_no || 'NPOP/MH/2024/78219'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#64748B]">Audit Status</span>
                <span className="font-semibold uppercase text-[#16A34A]">
                  {profile.verification_status || 'approved'}
                </span>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-[#1F2937]">
                <Building2 className="w-4 h-4 text-[#176B45]" />
                <span>Direct Payout Bank Account</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F0F2F0]">
                <span className="text-[#64748B]">Bank Name</span>
                <span className="font-semibold text-[#1F2937]">
                  {profile.bank_details?.bank_name || 'State Bank of India'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F0F2F0]">
                <span className="text-[#64748B]">Account Holder</span>
                <span className="font-semibold text-[#1F2937]">
                  {profile.bank_details?.account_holder || user?.name}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F0F2F0]">
                <span className="text-[#64748B]">Account Number</span>
                <span className="font-semibold text-[#1F2937]">
                  {profile.bank_details?.account_number || '•••• 9182'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#64748B]">IFSC Code</span>
                <span className="font-semibold text-[#1F2937]">
                  {profile.bank_details?.ifsc_code || 'SBIN0001824'}
                </span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* TAB: SETTINGS / FARM PROFILE EDIT */}
      {activeTab === 'settings' && (
        <Card className="max-w-2xl">
          <CardHeader
            title="Farm Profile & Account Settings"
            subtitle="Keep your grower name, contact number, and farm story up to date."
          />
          <form onSubmit={handleSaveProfile} className="pt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Grower Name"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              />
              <Input
                label="Phone Number"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Farm / Estate Name"
                value={profileForm.farm_name}
                onChange={(e) => setProfileForm({ ...profileForm, farm_name: e.target.value })}
              />
              <Input
                label="Farm Location"
                value={profileForm.farm_location}
                onChange={(e) => setProfileForm({ ...profileForm, farm_location: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Farming Method"
                value={profileForm.farming_type}
                onChange={(e) => setProfileForm({ ...profileForm, farming_type: e.target.value })}
              />
              <Input
                label="Certification Reg No."
                value={profileForm.certification_no}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, certification_no: e.target.value })
                }
              />
            </div>

            <Textarea
              label="Farm Bio"
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
            />

            <div className="pt-2 flex justify-end">
              <Button type="submit" loading={savingProfile}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      <Modal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit Product Listing' : 'Add New Farm Product'}
        subtitle="Set honest farm-gate pricing and live stock availability."
        icon={Sprout}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          {renderProductFormFields()}
          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#F0F2F0]">
            <Button
              variant="secondary"
              type="button"
              onClick={() => setProductModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={savingProduct}>
              {editingProduct ? 'Save Changes' : 'Publish Listing'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
