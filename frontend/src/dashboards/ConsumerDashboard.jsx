import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ShoppingBag,
  CheckCircle2,
  Truck,
  MapPin,
  Heart,
  Scale,
  ShieldCheck,
  RefreshCw,
  LayoutDashboard,
  Settings,
} from 'lucide-react';
import { consumerAPI, ordersAPI, homepageAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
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

const ORDER_BADGE_MAP = {
  delivered: 'success',
  shipped: 'info',
  preparing: 'warning',
  accepted: 'brand',
  placed: 'neutral',
  cancelled: 'error',
};

export default function ConsumerDashboard() {
  const { user, updateUser } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';

  const [activeTab, setActiveTab] = useState(
    initialTab === 'orders' ? 'history' : initialTab
  );

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam === 'orders' ? 'history' : tabParam);
    }
  }, [searchParams]);
  const [dashboardData, setDashboardData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '+91 98450 12830',
    street: user?.address?.street || 'Flat 402, Oakwood Residency, Baner Road',
    city: user?.address?.city || 'Pune',
    state: user?.address?.state || 'Maharashtra',
    pincode: user?.address?.pincode || '411045',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, ordRes, wishRes, recRes] = await Promise.all([
        consumerAPI.getDashboard(),
        ordersAPI.getAll(),
        consumerAPI.getWishlist(),
        homepageAPI.getFeaturedProducts(3),
      ]);
      setDashboardData(dashRes.data);
      setOrders(ordRes.data || []);
      setWishlist(wishRes.data || []);
      setRecommended((recRes.data || []).filter((p) => Number(p.available_stock || 0) > 0).slice(0, 3));
    } catch (err) {
      console.error(err);
      toast.error('Failed to load consumer dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await ordersAPI.updateStatus(orderId, 'cancelled', 'Cancelled by consumer buyer');
      toast.success('Order cancelled. Stock has been restored.');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not cancel order.');
    }
  };

  const handleRemoveWishlist = async (wishlistId) => {
    try {
      await consumerAPI.removeWishlist(wishlistId);
      toast.success('Removed from wishlist');
      loadData();
    } catch (err) {
      toast.error('Failed to remove from wishlist.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authAPI.updateProfile(profileForm);
      if (res.data?.user) updateUser(res.data.user);
      toast.success('Profile and delivery address updated.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const stats = dashboardData?.stats || {};
  const activeOrders = orders.filter((o) =>
    ['placed', 'accepted', 'preparing', 'shipped'].includes(o.status)
  );

  const orderSteps = [
    { key: 'placed', title: 'Order Placed', desc: 'Submitted to farmer' },
    { key: 'accepted', title: 'Accepted', desc: 'Harvest allocated' },
    { key: 'preparing', title: 'Preparing', desc: 'Harvesting & packing' },
    { key: 'shipped', title: 'Dispatched', desc: 'In transit' },
    { key: 'delivered', title: 'Delivered', desc: 'Verified fresh' },
  ];

  const getStepIndex = (status) => {
    switch (status) {
      case 'placed':
        return 0;
      case 'accepted':
        return 1;
      case 'preparing':
        return 2;
      case 'shipped':
        return 3;
      case 'delivered':
        return 4;
      default:
        return -1;
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tracking', label: 'Order Tracking', icon: Truck, count: activeOrders.length },
    { id: 'history', label: 'My Orders', icon: ShoppingBag, count: orders.length },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlist.length },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'profile', label: 'Profile & Settings', icon: Settings },
  ];

  const renderTrackingCards = (ordersList) =>
    ordersList.map((ord) => {
      const currentStepIndex = getStepIndex(ord.status);
      const timeline = ord.status_timeline || [];

      return (
        <Card key={ord.id || ord._id} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F0F2F0]">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  Order #{ord.order_number}
                </span>
                <Badge variant={ORDER_BADGE_MAP[ord.status] || 'brand'}>{ord.status}</Badge>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Farmer: <strong className="text-[#1F2937]">{ord.farmer_name}</strong> • Tracking #
                {ord.tracking_number}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                ₹{ord.total_amount}
              </div>
              <div className="text-xs text-[#16A34A] font-semibold">
                Saved ₹{ord.consumer_savings} vs retail
              </div>
            </div>
          </div>

          {/* 5-Stage Timeline */}
          <div className="relative pt-2 pb-1">
            <div className="hidden sm:block absolute top-7 left-[10%] right-[10%] h-1 bg-[#F0F2F0] rounded-full">
              <div
                className="h-full bg-[#16A34A] rounded-full transition-all duration-500"
                style={{ width: `${(Math.max(0, currentStepIndex) / 4) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
              {orderSteps.map((step, idx) => {
                const isDone = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                const matchedEvent = timeline.find((t) => t.status === step.key);

                return (
                  <div
                    key={step.key}
                    className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2"
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all shrink-0 ${
                        isDone
                          ? 'bg-[#16A34A] border-[#16A34A] text-white'
                          : 'bg-white border-[#E5E7EB] text-[#94A3B8]'
                      } ${isCurrent ? 'ring-4 ring-[#E9F5EE]' : ''}`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#1F2937]">{step.title}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {matchedEvent?.timestamp
                          ? new Date(matchedEvent.timestamp).toLocaleDateString()
                          : step.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Items Summary */}
          <div className="bg-[#F8FAF9] p-4 rounded-xl border border-[#E5E7EB] flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#1F2937] mr-1">Items:</span>
            {ord.items?.map((it, idx) => (
              <span
                key={idx}
                className="bg-white px-2.5 py-1 rounded-lg border border-[#E5E7EB] text-xs text-[#64748B]"
              >
                {it.quantity} {it.unit} {it.title} (₹{it.subtotal})
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <span className="text-[#64748B]">
              Delivery estimate: <strong className="text-[#1F2937]">{ord.delivery_estimate}</strong>
            </span>
            {['placed', 'accepted'].includes(ord.status) && (
              <button
                type="button"
                onClick={() => handleCancelOrder(ord.id || ord._id)}
                className="text-[#DC2626] font-semibold hover:underline cursor-pointer"
              >
                Cancel Order
              </button>
            )}
          </div>
        </Card>
      );
    });

  return (
    <DashboardLayout
      portalTitle="Buyer Portal"
      portalSubtitle={`Welcome back, ${user?.name}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      sidebarHeader={
        <div className="flex items-center gap-3">
          <img
            src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
            alt={user?.name}
            className="w-11 h-11 rounded-xl object-cover border border-[#E5E7EB] shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#1F2937] truncate">{user?.name}</div>
            <div className="text-[11px] text-[#64748B] truncate">{user?.email}</div>
            <div className="mt-1">
              <Badge variant="brand">Direct Buyer</Badge>
            </div>
          </div>
        </div>
      }
      sidebarFooter={
        <div className="p-3 rounded-xl bg-[#E9F5EE] border border-[#176B45]/15 space-y-0.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#176B45]">
            Total Middleman Savings
          </div>
          <div className="text-lg font-bold text-[#176B45] font-['Plus_Jakarta_Sans']">
            ₹{stats.total_middleman_savings || 0}
          </div>
        </div>
      }
      headerActions={
        <Link to="/marketplace">
          <Button size="sm">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Explore Harvests</span>
          </Button>
        </Link>
      }
    >
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Middleman Savings</span>
            <div className="w-8 h-8 rounded-lg bg-[#E9F5EE] text-[#176B45] flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#176B45] font-['Plus_Jakarta_Sans'] mt-2">
            ₹{stats.total_middleman_savings || 0}
          </div>
          <div className="text-[11px] text-[#16A34A] font-medium mt-1">
            Saved vs traditional retail
          </div>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Active Orders</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-2">
            {activeOrders.length}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">In transit or preparing</div>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Total Orders</span>
            <div className="w-8 h-8 rounded-lg bg-[#F4F7F5] text-[#1F2937] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-2">
            {orders.length}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">Direct farm purchases</div>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Direct Farm Spend</span>
            <div className="w-8 h-8 rounded-lg bg-[#E9F5EE] text-[#176B45] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-2">
            ₹{stats.total_spent || 0}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">Paid directly to growers</div>
        </Card>
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {activeOrders.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  Active Shipment Tracking
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('tracking')}
                  className="text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
                >
                  View all active ({activeOrders.length}) →
                </button>
              </div>
              {renderTrackingCards(activeOrders.slice(0, 1))}
            </div>
          )}

          {recommended.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                    Recommended Harvests
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Fresh listings currently available direct from verified farms
                  </p>
                </div>
                <Link
                  to="/marketplace"
                  className="text-xs font-semibold text-[#176B45] hover:underline"
                >
                  Browse Marketplace →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {recommended.map((prod) => (
                  <ProductCard key={prod.id || prod._id} product={prod} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: ORDER TRACKING */}
      {activeTab === 'tracking' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Live Order Tracking
              </h2>
              <p className="text-xs text-[#64748B]">
                Track every order from farm confirmation to doorstep delivery.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={loadData}>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </Button>
          </div>

          {activeOrders.length > 0 ? (
            <div className="space-y-4">{renderTrackingCards(activeOrders)}</div>
          ) : (
            <EmptyState
              icon={Truck}
              title="No active orders in transit"
              description="Your previous orders have been completed. Explore today's fresh harvests to place a direct order."
              action={
                <Link to="/marketplace">
                  <Button size="sm">Shop Marketplace</Button>
                </Link>
              }
            />
          )}
        </div>
      )}

      {/* TAB: MY ORDERS HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                My Orders ({orders.length})
              </h2>
              <p className="text-xs text-[#64748B]">Complete receipt history of your direct farm orders.</p>
            </div>
          </div>

          {orders.length > 0 ? (
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>Order ID</TableHeaderCell>
                  <TableHeaderCell>Date</TableHeaderCell>
                  <TableHeaderCell>Farmer</TableHeaderCell>
                  <TableHeaderCell>Items</TableHeaderCell>
                  <TableHeaderCell>Savings</TableHeaderCell>
                  <TableHeaderCell>Total</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {orders.map((ord) => (
                  <TableRow key={ord.id || ord._id}>
                    <TableCell className="font-bold text-[#176B45]">#{ord.order_number}</TableCell>
                    <TableCell className="text-[#64748B]">
                      {new Date(ord.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-medium text-[#1F2937]">{ord.farmer_name}</TableCell>
                    <TableCell className="text-[#64748B] max-w-[240px] truncate">
                      {ord.items?.map((i) => `${i.quantity} ${i.unit} ${i.title}`).join(', ')}
                    </TableCell>
                    <TableCell className="font-semibold text-[#16A34A]">
                      ₹{ord.consumer_savings}
                    </TableCell>
                    <TableCell className="font-bold text-[#1F2937]">₹{ord.total_amount}</TableCell>
                    <TableCell>
                      <Badge variant={ORDER_BADGE_MAP[ord.status] || 'neutral'}>{ord.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={ShoppingBag}
              title="No orders placed yet"
              description="Once you place an order in the marketplace, your receipt and tracking timeline will appear here."
              action={
                <Link to="/marketplace">
                  <Button size="sm">Explore Marketplace</Button>
                </Link>
              }
            />
          )}
        </div>
      )}

      {/* TAB: WISHLIST */}
      {activeTab === 'wishlist' && (
        <Card className="space-y-5">
          <CardHeader
            title={`Saved Wishlist (${wishlist.length})`}
            subtitle="Crops saved for quick reordering."
          />

          {wishlist.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlist.map((item) => {
                const prod = item.product || {};
                const img =
                  (prod.images && prod.images[0]) ||
                  'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80';
                return (
                  <div
                    key={item.id || item._id}
                    className="border border-[#E5E7EB] rounded-xl p-4 flex gap-3.5 items-center bg-white"
                  >
                    <img
                      src={img}
                      alt={prod.title}
                      className="w-16 h-16 rounded-lg object-cover border border-[#F0F2F0] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-bold text-[#1F2937] text-xs truncate">{prod.title}</h4>
                      <p className="text-xs font-semibold text-[#176B45]">
                        ₹{prod.price_per_unit}/{prod.unit}
                      </p>
                      <div className="flex items-center gap-3 pt-1">
                        <Link
                          to={`/products/${prod.id || prod._id}`}
                          className="text-[11px] font-semibold text-[#176B45] hover:underline"
                        >
                          View Product
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemoveWishlist(item.id || item._id)}
                          className="text-[11px] font-medium text-[#DC2626] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              description="Tap the heart icon on any marketplace crop to save it here."
              action={
                <Link to="/marketplace">
                  <Button size="sm">Browse Crops</Button>
                </Link>
              }
            />
          )}
        </Card>
      )}

      {/* TAB: ADDRESSES */}
      {activeTab === 'addresses' && (
        <Card className="max-w-2xl space-y-4">
          <CardHeader
            title="Delivery Addresses"
            subtitle="Primary destination used for direct farm harvest deliveries."
          />
          <div className="p-5 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#1F2937]">Primary Address</span>
              <Badge variant="brand">Default</Badge>
            </div>
            <p className="text-[#64748B] leading-relaxed">
              {profileForm.street}
              <br />
              {profileForm.city}, {profileForm.state} - {profileForm.pincode}
            </p>
            <p className="text-[#1F2937] font-medium">Phone: {profileForm.phone}</p>
          </div>
          <div>
            <Button variant="secondary" size="sm" onClick={() => setActiveTab('profile')}>
              Edit Delivery Address
            </Button>
          </div>
        </Card>
      )}

      {/* TAB: PROFILE & SETTINGS */}
      {activeTab === 'profile' && (
        <Card className="max-w-2xl">
          <CardHeader
            title="Account Profile & Delivery Settings"
            subtitle="Update your contact details and default delivery address."
          />
          <form onSubmit={handleSaveProfile} className="pt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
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

            <Input
              label="Street Address"
              value={profileForm.street}
              onChange={(e) => setProfileForm({ ...profileForm, street: e.target.value })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="City"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
              />
              <Input
                label="State"
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
              />
              <Input
                label="Pincode"
                value={profileForm.pincode}
                onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" loading={savingProfile}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      )}
    </DashboardLayout>
  );
}
