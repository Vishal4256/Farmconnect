import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  ArrowRight,
  ShieldCheck,
  Truck,
  Scale,
  CheckCircle2,
  ShoppingBag,
  Star,
  Info,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { homepageAPI, productsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { Button, Badge, Card, Modal, ProductCardSkeleton } from '../components/ui';
import toast from 'react-hot-toast';

export default function HomePage({ onOpenCalculator }) {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [reviews, setReviews] = useState([]);

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [productsError, setProductsError] = useState(null);

  const [calcCrops, setCalcCrops] = useState([
    { id: 'tomatoes', name: 'Desi Organic Tomatoes', farmerPrice: 28, middlemanPrice: 45, unit: 'kg', icon: '🍅' },
    { id: 'onions', name: 'Nashik Red Onions', farmerPrice: 32, middlemanPrice: 48, unit: 'kg', icon: '🧅' },
    { id: 'carrots', name: 'Hillside Orange Carrots', farmerPrice: 40, middlemanPrice: 65, unit: 'kg', icon: '🥕' },
    { id: 'strawberries', name: 'Mountain Strawberries', farmerPrice: 110, middlemanPrice: 180, unit: 'box', icon: '🍓' },
    { id: 'spinach', name: 'Baby Spinach (Palak)', farmerPrice: 20, middlemanPrice: 35, unit: 'bunch', icon: '🥬' },
    { id: 'honey', name: 'Wild Multi-Flora Honey', farmerPrice: 290, middlemanPrice: 450, unit: 'jar', icon: '🍯' },
  ]);
  const [selectedCropId, setSelectedCropId] = useState('tomatoes');
  const [calcQuantity, setCalcQuantity] = useState(10);

  const [activeTrustModal, setActiveTrustModal] = useState(null);

  const fetchAllHomeData = async () => {
    try {
      setLoadingStats(true);
      const resStats = await homepageAPI.getStats();
      if (resStats.data) setStats(resStats.data);
    } catch (err) {
      console.warn('Could not load dynamic platform statistics:', err);
    } finally {
      setLoadingStats(false);
    }

    try {
      setLoadingProducts(true);
      setProductsError(null);
      const [prodRes, catRes] = await Promise.all([
        homepageAPI.getFeaturedProducts(6),
        productsAPI.getCategories(),
      ]);
      const available = (prodRes.data || []).filter((p) => Number(p.available_stock || 0) > 0);
      setFeaturedProducts(available);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error('Failed to load featured products', err);
      setProductsError('Failed to load fresh harvests from the database.');
    } finally {
      setLoadingProducts(false);
    }

    try {
      setLoadingReviews(true);
      const revRes = await homepageAPI.getFeaturedReviews(3);
      if (revRes.data && revRes.data.length > 0) {
        setReviews(revRes.data);
      }
    } catch (err) {
      console.warn('Could not load reviews:', err);
    } finally {
      setLoadingReviews(false);
    }

    try {
      const compRes = await homepageAPI.getPriceComparison();
      if (compRes.data?.commodities && compRes.data.commodities.length > 0) {
        const mapped = compRes.data.commodities.map((c) => ({
          id: c.id,
          name: c.name,
          farmerPrice: c.farmer_price,
          middlemanPrice: c.middleman_price,
          unit: c.unit || 'kg',
          icon: c.icon || '🌱',
        }));
        setCalcCrops(mapped);
        setSelectedCropId(mapped[0].id);
      }
    } catch (err) {
      // Keep default crop presets
    }
  };

  useEffect(() => {
    fetchAllHomeData();
  }, []);

  const handleTrackOrdersClick = () => {
    if (isAuthenticated) {
      navigate('/consumer/dashboard?tab=tracking');
    } else {
      toast('Please sign in to track your direct farm orders.', { icon: 'ℹ️' });
      navigate('/login');
    }
  };

  const handleFarmerDashboardClick = () => {
    if (isAuthenticated && role === 'farmer') {
      navigate('/farmer/dashboard');
    } else if (isAuthenticated && role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/register?role=farmer');
    }
  };

  const currentCrop = calcCrops.find((c) => c.id === selectedCropId) || calcCrops[0];
  const validQty = Math.max(1, Number(calcQuantity) || 1);
  const directCost = Math.round(currentCrop.farmerPrice * validQty);
  const traditionalCost = Math.round(currentCrop.middlemanPrice * validQty);
  const estimatedSavings = Math.max(0, traditionalCost - directCost);
  const savingsPercentage =
    traditionalCost > 0 ? Math.round((estimatedSavings / traditionalCost) * 100) : 0;
  const totalPaidToFarmer = directCost;

  const chartData = [
    { name: 'FarmConnect Direct', amount: directCost, fill: '#176B45' },
    { name: 'Traditional Market', amount: traditionalCost, fill: '#CBD5E1' },
    { name: 'Consumer Savings', amount: estimatedSavings, fill: '#229665' },
  ];

  const trustPillars = [
    {
      id: 'direct-sales',
      title: 'Direct Farmer Sales',
      short: '100% of crop price paid directly to growers with zero broker deductions.',
      icon: Sprout,
      modalTitle: '100% Direct Farmer Compensation',
      desc: 'Unlike traditional mandi systems that deduct 15% to 35% in commission and weighment cuts from growers, FarmConnect ensures cultivators receive 100% of their listed crop price. A flat 3% platform fee and delivery charge are itemized transparently at checkout.',
      benefit: '100% of listed price paid directly to the grower.',
    },
    {
      id: 'transparent-pricing',
      title: 'Transparent Pricing',
      short: 'Itemized breakdown of farmer payout, platform fee, and logistics.',
      icon: Scale,
      modalTitle: 'Itemized Price Transparency',
      desc: 'Every product card, product detail page, and checkout screen shows the exact farm-gate price, platform operational cost, and comparison against traditional retail markups.',
      benefit: 'Save 25% to 40% compared to multi-tier retail chains.',
    },
    {
      id: 'verified-farmers',
      title: 'Verified Farmers',
      short: 'Every producer is audited for landholding and cultivation credentials.',
      icon: ShieldCheck,
      modalTitle: 'Verified Producer Identity & Landholding',
      desc: 'Every farmer on FarmConnect submits government land records and organic certification details inspected by platform administrators before receiving their verified producer badge.',
      benefit: '100% verified cultivator authenticity and farm origin.',
    },
    {
      id: 'order-tracking',
      title: 'Order Tracking',
      short: 'Live 5-stage fulfillment from harvest allocation to doorstep delivery.',
      icon: Truck,
      modalTitle: 'Farm-to-Door Order Tracking',
      desc: 'Produce is harvested fresh upon confirmation and tracked through five transparent stages: Placed, Accepted, Preparing, Dispatched, and Delivered.',
      benefit: 'Harvested fresh and delivered within 24–48 hours.',
    },
  ];

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      <section className="bg-white border-b border-[#F0F2F0] pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9F5EE] border border-[#176B45]/15 text-[#176B45] text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#176B45]" />
                <span>Direct-to-Consumer Agricultural Marketplace</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans'] tracking-tight leading-[1.12]">
                Connecting Farmers Directly to Consumers
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-2xl">
                Discover fresh farm produce, support local farmers, and enjoy fair prices without unnecessary intermediaries.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link to="/marketplace">
                  <Button size="lg" className="w-full sm:w-auto">
                    <ShoppingBag className="w-4 h-4" />
                    <span>Explore Marketplace</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleFarmerDashboardClick}
                  className="w-full sm:w-auto"
                >
                  <Sprout className="w-4 h-4 text-[#176B45]" />
                  <span>
                    {isAuthenticated && role === 'farmer' ? 'Open Farmer Dashboard' : 'Join as Farmer'}
                  </span>
                </Button>
              </div>

              {/* Dynamic Platform Stats */}
              {loadingStats ? (
                <div className="pt-6 border-t border-[#F0F2F0] grid grid-cols-2 sm:grid-cols-4 gap-4 animate-pulse">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-14 bg-[#F8FAF9] rounded-xl border border-[#F0F2F0]" />
                  ))}
                </div>
              ) : (
                <div className="pt-6 border-t border-[#F0F2F0] grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div>
                    <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                      {stats?.registered_farmers ?? 4}+
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mt-0.5">Verified Farmers</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                      {stats?.total_products ?? 9}+
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mt-0.5">Active Harvests</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                      {stats?.orders_completed ?? 2}+
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mt-0.5">Orders Delivered</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[#176B45] font-['Plus_Jakarta_Sans']">
                      +{stats?.avg_farmer_earnings_increase_percent ?? 38}%
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mt-0.5">Farmer Margin Gain</div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Clean Photography & Price Comparison Card */}
            <div className="lg:col-span-5">
              <div className="relative bg-white rounded-xl border border-[#E5E7EB] p-2.5 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)]">
                <div className="relative rounded-lg overflow-hidden aspect-[4/3] bg-[#F8FAF9]">
                  <img
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80"
                    alt="Fresh organic produce harvested directly from verified farms"
                    className="w-full h-full object-cover"
                  />

                  {/* Top-left Verified Producer Pill */}
                  <div className="absolute top-3 left-3 bg-white/95 px-3 py-1.5 rounded-lg border border-[#E5E7EB] shadow-xs flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#176B45]" />
                    <div className="text-[11px] leading-tight">
                      <div className="font-semibold text-[#1F2937]">Ramesh Patil • Nashik</div>
                      <div className="text-[#64748B]">Verified Organic Grower</div>
                    </div>
                  </div>
                </div>

                {/* Below-image Crisp Price Comparison Strip */}
                <div className="mt-2.5 p-3.5 rounded-lg bg-[#F8FAF9] border border-[#F0F2F0] flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#1F2937]">
                        Desi Organic Tomatoes
                      </span>
                      <Badge variant="brand">Save 38%</Badge>
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      100% of ₹28 base price goes directly to farmer
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-bold text-[#176B45] font-['Plus_Jakarta_Sans']">
                      ₹28/kg
                    </div>
                    <div className="text-[11px] text-[#94A3B8] line-through">₹45/kg retail</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Categories Quick Strip */}
          {categories.length > 0 && (
            <div className="mt-12 pt-8 border-t border-[#F0F2F0]">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Browse by Harvest Category
                </span>
                <Link
                  to="/marketplace"
                  className="text-xs font-semibold text-[#176B45] hover:underline flex items-center gap-1"
                >
                  <span>Full Directory</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.name}
                    to={`/marketplace?category=${encodeURIComponent(cat.name)}`}
                    className="group flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#176B45]/40 hover:bg-[#F8FAF9] transition-all"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80';
                      }}
                      className="w-10 h-10 rounded-lg object-cover border border-[#F0F2F0] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#1F2937] group-hover:text-[#176B45] truncate">
                        {cat.name}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {cat.product_count || 0} items
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section id="how-it-works" className="bg-[#F8FAF9] border-b border-[#E5E7EB] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-2">
            <Badge variant="brand">Transparent Supply Chain</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              How FarmConnect Works
            </h2>
            <p className="text-sm text-[#64748B]">
              Traditional produce passes through 4 to 6 intermediaries before reaching your kitchen. FarmConnect simplifies it into three direct steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <Card hover className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-9 h-9 rounded-lg bg-[#E9F5EE] text-[#176B45] font-bold text-sm flex items-center justify-center border border-[#176B45]/15">
                    01
                  </span>
                  <Badge variant="neutral">Producer</Badge>
                </div>
                <h3 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mb-2">
                  Farmer lists products
                </h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Verified farmers publish fresh harvests with harvest dates, available stock, and transparent farm-gate prices per unit.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F0F2F0] flex items-center justify-between text-xs">
                <span className="text-[#16A34A] font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 0% broker fee
                </span>
                <Link
                  to="/register?role=farmer"
                  className="font-semibold text-[#176B45] hover:underline flex items-center gap-1"
                >
                  Join as Farmer <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Card>

            {/* Step 2 */}
            <Card hover className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-9 h-9 rounded-lg bg-[#E9F5EE] text-[#176B45] font-bold text-sm flex items-center justify-center border border-[#176B45]/15">
                    02
                  </span>
                  <Badge variant="neutral">Buyer</Badge>
                </div>
                <h3 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mb-2">
                  Consumer orders directly
                </h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Households and restaurants inspect farm origin, compare direct prices against retail benchmarks, and place orders directly.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F0F2F0] flex items-center justify-between text-xs">
                <span className="text-[#16A34A] font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Save up to 38%
                </span>
                <Link
                  to="/marketplace"
                  className="font-semibold text-[#176B45] hover:underline flex items-center gap-1"
                >
                  Explore Marketplace <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Card>

            {/* Step 3 */}
            <Card hover className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-9 h-9 rounded-lg bg-[#E9F5EE] text-[#176B45] font-bold text-sm flex items-center justify-center border border-[#176B45]/15">
                    03
                  </span>
                  <Badge variant="neutral">Logistics</Badge>
                </div>
                <h3 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mb-2">
                  Fresh produce gets delivered
                </h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Growers harvest fresh upon confirmation and dispatch directly to your doorstep within 24–48 hours with live tracking.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F0F2F0] flex items-center justify-between text-xs">
                <span className="text-[#16A34A] font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Live tracking
                </span>
                <button
                  type="button"
                  onClick={handleTrackOrdersClick}
                  className="font-semibold text-[#176B45] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Track Orders <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. TODAY'S FRESH HARVESTS */}
      <section className="bg-white py-16 border-b border-[#F0F2F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <Badge variant="brand">Direct From Local Growers</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Today&apos;s Fresh Farm Harvests
              </h2>
              <p className="text-sm text-[#64748B]">
                Verified farmer listings with transparent farm-gate pricing and live stock availability.
              </p>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B45] hover:text-[#125537] shrink-0"
            >
              <span>View all products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : productsError ? (
            <Card className="text-center py-12 space-y-3 border-red-200">
              <AlertCircle className="w-10 h-10 text-[#DC2626] mx-auto" />
              <h3 className="text-base font-bold text-[#1F2937]">{productsError}</h3>
              <p className="text-xs text-[#64748B]">
                Please verify that the Django REST API server is running.
              </p>
              <div>
                <Button onClick={fetchAllHomeData} size="sm">
                  Retry Loading Harvests
                </Button>
              </div>
            </Card>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id || product._id} product={product} />
              ))}
            </div>
          ) : (
            <Card className="text-center py-12 space-y-3">
              <Sprout className="w-10 h-10 text-[#176B45] mx-auto" />
              <h3 className="text-base font-bold text-[#1F2937]">
                Fresh crops are currently being harvested
              </h3>
              <p className="text-xs text-[#64748B]">
                Explore the full marketplace catalog for regional grain, spice, and fruit listings.
              </p>
              <Link to="/marketplace">
                <Button size="sm">Browse Full Catalog</Button>
              </Link>
            </Card>
          )}
        </div>
      </section>

      {/* 4. AGRICULTURAL ECONOMICS (Light Grey Section — White Cards) */}
      <section id="impact" className="bg-[#F4F7F5] border-b border-[#E5E7EB] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <Badge variant="brand">Agricultural Economics</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Why Direct Selling Transforms Farm &amp; Household Economics
            </h2>
            <p className="text-sm text-[#64748B]">
              By removing multi-tier auction brokers and wholesale markups, value flows directly to the farmer and savings stay with the buyer.
            </p>
          </div>

          {/* Market Comparison Visual Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Traditional Chain Card */}
            <Card className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0F2F0]">
                <div>
                  <h3 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                    Traditional Supply Chain
                  </h3>
                  <p className="text-xs text-[#64748B]">4–6 intermediaries between farm &amp; retail</p>
                </div>
                <Badge variant="error">High Markup</Badge>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#64748B]">Farmer net share</span>
                    <span className="font-semibold text-[#1F2937]">~28%</span>
                  </div>
                  <div className="w-full h-2 bg-[#F4F7F5] rounded-full overflow-hidden">
                    <div className="h-full bg-[#94A3B8] rounded-full" style={{ width: '28%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#64748B]">Mandi agents, wholesalers &amp; retailers</span>
                    <span className="font-semibold text-[#DC2626]">~72%</span>
                  </div>
                  <div className="w-full h-2 bg-[#F4F7F5] rounded-full overflow-hidden">
                    <div className="h-full bg-[#DC2626]/70 rounded-full" style={{ width: '72%' }} />
                  </div>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-[#64748B] pt-2 border-t border-[#F0F2F0]">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#94A3B8] mt-1.5 shrink-0" />
                  <span>Growers face arbitrary commission cuts and delayed settlements.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#94A3B8] mt-1.5 shrink-0" />
                  <span>Produce spends 5–10 days in cold storage and transit hubs.</span>
                </li>
              </ul>
            </Card>

            {/* FarmConnect Direct Card */}
            <Card className="space-y-5 border-[#176B45]/40">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0F2F0]">
                <div>
                  <h3 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                    FarmConnect Direct Model
                  </h3>
                  <p className="text-xs text-[#64748B]">Direct farm-to-buyer digital settlement</p>
                </div>
                <Badge variant="brand">100% Transparent</Badge>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#1F2937] font-medium">Direct farmer crop payout</span>
                    <span className="font-bold text-[#176B45]">100% of listed price</span>
                  </div>
                  <div className="w-full h-2 bg-[#E9F5EE] rounded-full overflow-hidden">
                    <div className="h-full bg-[#176B45] rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#64748B]">Average consumer retail savings</span>
                    <span className="font-bold text-[#16A34A]">25% – 40% saved</span>
                  </div>
                  <div className="w-full h-2 bg-[#F4F7F5] rounded-full overflow-hidden">
                    <div className="h-full bg-[#229665] rounded-full" style={{ width: '38%' }} />
                  </div>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-[#1F2937] pt-2 border-t border-[#F0F2F0]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Farmers set their own fair prices and receive 100% of crop value.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Dispatched fresh within 24 hours with full origin &amp; fee transparency.</span>
                </li>
              </ul>
            </Card>
          </div>

          {/* Dual Value Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#176B45]">
                  For Farmers &amp; Cooperatives
                </div>
                <h3 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  Higher Earnings &amp; Direct Buyer Relationships
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  Eliminate mandi brokerage deductions, manage live harvest inventory, and track payouts directly from your dashboard.
                </p>
              </div>
              <div>
                <Button variant="outline" size="sm" onClick={handleFarmerDashboardClick}>
                  <span>{isAuthenticated && role === 'farmer' ? 'Open Farmer Dashboard' : 'Explore Farmer Portal'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>

            <Card className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#176B45]">
                  For Households &amp; Restaurants
                </div>
                <h3 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  Fresh Morning Produce at Honest Prices
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  Buy directly from verified regional farms with itemized pricing, harvest dates, and live 5-step delivery tracking.
                </p>
              </div>
              <div>
                <Link to="/marketplace">
                  <Button size="sm">
                    <span>Start Shopping Fresh Harvests</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE PRICE & SAVINGS CALCULATOR */}
      <section id="price-transparency" className="bg-white py-16 border-b border-[#F0F2F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8 space-y-2">
            <Badge variant="brand">Interactive Price Calculator</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Middleman Margin &amp; Savings Calculator
            </h2>
            <p className="text-sm text-[#64748B]">
              Select a commodity and purchase quantity to calculate real-time consumer savings and direct farmer payouts.
            </p>
          </div>

          <Card padding="p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Controls */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2.5">
                    1. Select Agricultural Produce
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {calcCrops.map((crop) => {
                      const active = selectedCropId === crop.id;
                      return (
                        <button
                          type="button"
                          key={crop.id}
                          onClick={() => setSelectedCropId(crop.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            active
                              ? 'border-[#176B45] bg-[#E9F5EE] text-[#176B45]'
                              : 'border-[#E5E7EB] bg-white hover:bg-[#F8FAF9] text-[#1F2937]'
                          }`}
                        >
                          <span className="text-lg mb-1">{crop.icon}</span>
                          <div className="text-xs font-semibold leading-tight truncate">
                            {crop.name}
                          </div>
                          <div className="text-[11px] font-medium text-[#64748B] mt-1">
                            ₹{crop.farmerPrice}/{crop.unit}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 bg-[#F8FAF9] p-4 rounded-xl border border-[#E5E7EB]">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <label className="uppercase tracking-wider text-[#64748B]">
                      2. Quantity
                    </label>
                    <span className="text-[#176B45] bg-white px-2.5 py-1 rounded-lg border border-[#E5E7EB]">
                      {validQty} {currentCrop.unit}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={validQty}
                    onChange={(e) => setCalcQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#176B45]"
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {[5, 10, 25, 50, 100].map((preset) => (
                      <button
                        type="button"
                        key={preset}
                        onClick={() => setCalcQuantity(preset)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          validQty === preset
                            ? 'bg-[#176B45] text-white'
                            : 'bg-white border border-[#E5E7EB] text-[#64748B] hover:text-[#1F2937]'
                        }`}
                      >
                        {preset} {currentCrop.unit}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3.5 bg-[#F8FAF9] border border-[#E5E7EB] rounded-xl text-xs text-[#64748B] leading-relaxed">
                  <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <span>
                    Traditional retail prices (₹{currentCrop.middlemanPrice}/{currentCrop.unit}) reflect typical urban supermarket and mandi broker spreads.
                  </span>
                </div>
              </div>

              {/* Right Summary & Chart */}
              <div className="lg:col-span-6 bg-[#F8FAF9] p-5 sm:p-6 rounded-xl border border-[#E5E7EB] space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                  <div>
                    <h4 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                      {currentCrop.name}
                    </h4>
                    <p className="text-xs text-[#64748B]">
                      {validQty} {currentCrop.unit} direct harvest calculation
                    </p>
                  </div>
                  <Badge variant="success">Save {savingsPercentage}%</Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white p-3.5 rounded-xl border border-[#E5E7EB]">
                    <div className="text-[11px] font-medium text-[#64748B]">FarmConnect Direct</div>
                    <div className="text-xl font-bold text-[#176B45] mt-1 font-['Plus_Jakarta_Sans']">
                      ₹{directCost}
                    </div>
                    <div className="text-[11px] text-[#64748B]">₹{currentCrop.farmerPrice}/{currentCrop.unit}</div>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-[#E5E7EB]">
                    <div className="text-[11px] font-medium text-[#64748B]">Traditional Retail</div>
                    <div className="text-xl font-bold text-[#94A3B8] line-through mt-1 font-['Plus_Jakarta_Sans']">
                      ₹{traditionalCost}
                    </div>
                    <div className="text-[11px] text-[#64748B]">₹{currentCrop.middlemanPrice}/{currentCrop.unit}</div>
                  </div>
                  <div className="bg-[#E9F5EE] p-3.5 rounded-xl border border-[#176B45]/20">
                    <div className="text-[11px] font-semibold text-[#176B45]">Net Savings</div>
                    <div className="text-xl font-bold text-[#176B45] mt-1 font-['Plus_Jakarta_Sans']">
                      ₹{estimatedSavings}
                    </div>
                    <div className="text-[11px] text-[#176B45]">Farmer gets ₹{totalPaidToFarmer}</div>
                  </div>
                </div>

                {/* Live Comparison BarChart */}
                <div className="bg-white p-4 rounded-xl border border-[#E5E7EB]">
                  <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-3">
                    Cost &amp; Savings Visualization (₹)
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F0" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                        <Tooltip
                          formatter={(v) => [`₹${v}`, 'Amount']}
                          contentStyle={{
                            borderRadius: '10px',
                            border: '1px solid #E5E7EB',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={44}>
                          {chartData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onOpenCalculator}
                    className="text-xs font-semibold text-[#176B45] hover:underline text-left cursor-pointer"
                  >
                    Open detailed breakdown modal →
                  </button>
                  <Link to="/marketplace" className="shrink-0">
                    <Button size="sm" className="w-full sm:w-auto">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Shop Direct Harvests</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="bg-white py-16 border-b border-[#F0F2F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <Badge variant="brand">Community Feedback</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Trusted by Growers &amp; Households
            </h2>
            <p className="text-sm text-[#64748B]">
              Verified reviews from direct farm purchasers and partner agricultural producers.
            </p>
          </div>

          {loadingReviews ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white p-6 rounded-xl border border-[#E5E7EB] animate-pulse space-y-4">
                  <div className="h-4 bg-[#F0F2F0] rounded w-1/3" />
                  <div className="h-16 bg-[#F8FAF9] rounded" />
                  <div className="h-10 bg-[#F0F2F0] rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev, idx) => (
                <Card key={rev._id || rev.id || idx} className="flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5 text-amber-400">
                        {[...Array(rev.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      {rev.is_verified_buyer && (
                        <Badge variant="success">
                          <Check className="w-3 h-3" /> Verified Buyer
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-[#1F2937] leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>

                    {rev.product_title && (
                      <div className="text-xs font-medium text-[#176B45] bg-[#E9F5EE] px-2.5 py-1.5 rounded-lg inline-block">
                        Harvest: {rev.product_title}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-[#F0F2F0]">
                    <img
                      src={
                        rev.consumer_avatar ||
                        `https://api.dicebear.com/7.x/initials/svg?seed=${rev.consumer_name || 'Buyer'}`
                      }
                      alt={rev.consumer_name || 'Reviewer'}
                      className="w-9 h-9 rounded-full object-cover border border-[#E5E7EB]"
                    />
                    <div>
                      <div className="font-semibold text-xs text-[#1F2937]">{rev.consumer_name}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {rev.role_desc || 'Verified Purchaser'}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-8 text-sm text-[#64748B]">
              Verified reviews will appear here as orders are delivered.
            </Card>
          )}
        </div>
      </section>

      {/* 7. TRUST SECTION */}
      <section className="bg-[#F8FAF9] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {trustPillars.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() =>
                    setActiveTrustModal({
                      title: item.modalTitle,
                      icon: Icon,
                      desc: item.desc,
                      benefit: item.benefit,
                    })
                  }
                  className="bg-white p-5 rounded-xl border border-[#E5E7EB] hover:border-[#176B45]/40 text-left transition-all cursor-pointer flex flex-col gap-3 group"
                >
                  <div className="w-10 h-10 rounded-[10px] bg-[#E9F5EE] text-[#176B45] flex items-center justify-center border border-[#176B45]/15">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1F2937] group-hover:text-[#176B45] font-['Plus_Jakarta_Sans']">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{item.short}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust Detail Modal */}
      <Modal
        isOpen={!!activeTrustModal}
        onClose={() => setActiveTrustModal(null)}
        title={activeTrustModal?.title}
        icon={activeTrustModal?.icon}
        footer={
          <Button onClick={() => setActiveTrustModal(null)} size="sm">
            Close
          </Button>
        }
      >
        {activeTrustModal && (
          <div className="space-y-4">
            <p className="text-sm text-[#64748B] leading-relaxed">{activeTrustModal.desc}</p>
            <div className="p-3.5 bg-[#E9F5EE] rounded-xl border border-[#176B45]/20 text-xs font-semibold text-[#176B45] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{activeTrustModal.benefit}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
