import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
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

/* -------------------------------------------------------------------------- */
/*  Scoped styles (fonts + keyframes). Namespaced under .fc-home so the        */
/*  navbar and the rest of the app keep their own typography.                  */
/* -------------------------------------------------------------------------- */
const HOME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Instrument+Sans:wght@400..700&display=swap');

.fc-home { font-family: 'Instrument Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; }
.fc-home .fc-display {
  font-family: 'Bricolage Grotesque', 'Instrument Sans', system-ui, sans-serif;
  font-weight: 700;
  letter-spacing: -0.028em;
}
.fc-home .fc-outline {
  color: transparent;
  -webkit-text-stroke: 1.5px #176B45;
  transition: color 0.45s ease;
}
.fc-home .group:hover .fc-outline { color: #176B45; }

.fc-noscroll { scrollbar-width: none; -ms-overflow-style: none; }
.fc-noscroll::-webkit-scrollbar { display: none; }

/* Marquee */
.fc-marquee {
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
}
.fc-marquee-track { display: flex; width: max-content; animation: fc-scroll linear infinite; will-change: transform; }
.fc-marquee:hover .fc-marquee-track { animation-play-state: paused; }
@keyframes fc-scroll { to { transform: translateX(-50%); } }

/* Hero image drift + hanging price tag */
@keyframes fc-zoom { from { transform: scale(1); } to { transform: scale(1.07); } }
.fc-kenburns { animation: fc-zoom 18s ease-in-out infinite alternate; }
@keyframes fc-swing { 0%, 100% { transform: rotate(-3.5deg); } 50% { transform: rotate(-0.5deg); } }
.fc-swing { transform-origin: 18px 14px; animation: fc-swing 7s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .fc-marquee-track, .fc-kenburns, .fc-swing { animation: none !important; }
}
`;

/* -------------------------------------------------------------------------- */
/*  Motion helpers                                                             */
/* -------------------------------------------------------------------------- */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -6% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, inView];
}

const REVEAL_FROM = {
  left: 'translate3d(-64px, 0, 0)',
  right: 'translate3d(64px, 0, 0)',
  down: 'translate3d(0, -48px, 0)', // drops in from above
  up: 'translate3d(0, 40px, 0)',
};

/** Directional entrance: from = 'left' | 'right' | 'down' (drops from above) | 'up' */
function Reveal({ from = 'up', delay = 0, className = '', children }) {
  const [ref, inView] = useInView();
  const easing = from === 'down' ? 'cubic-bezier(0.34, 1.45, 0.64, 1)' : 'cubic-bezier(0.22, 1, 0.36, 1)';
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translate3d(0,0,0)' : REVEAL_FROM[from],
        transition: `opacity 0.7s ease ${delay}ms, transform 0.9s ${easing} ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/** Tweens a number whenever `value` changes. */
function AnimatedNumber({ value, prefix = '', suffix = '', duration = 900 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      current.current = target;
      setDisplay(target);
      return undefined;
    }
    const from = current.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (target - from) * eased);
      current.current = next;
      setDisplay(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return (
    <>
      {prefix}
      {display}
      {suffix}
    </>
  );
}

/** Single bar that fills when scrolled into view. */
function FillBar({ pct, trackClass, fillClass, delay = 0 }) {
  const [ref, inView] = useInView(0.4);
  return (
    <div ref={ref} className={trackClass}>
      <div
        className={fillClass}
        style={{
          width: inView ? `${pct}%` : '0%',
          transition: `width 1.2s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        }}
      />
    </div>
  );
}

/** Segmented bar: segments = [{ pct, className, label }] */
function SplitBar({ segments }) {
  const [ref, inView] = useInView(0.4);
  return (
    <div ref={ref} className="flex w-full h-12 sm:h-14 rounded-md overflow-hidden bg-white/10">
      {segments.map((s, i) => (
        <div
          key={i}
          className={`h-full flex items-center px-3 sm:px-4 text-sm font-bold whitespace-nowrap overflow-hidden ${s.className}`}
          style={{
            width: inView ? `${s.pct}%` : '0%',
            transition: `width 1.3s cubic-bezier(0.22, 1, 0.36, 1) ${i * 160}ms`,
          }}
        >
          {s.label}
        </div>
      ))}
    </div>
  );
}

/** Infinite ticker. Pauses on hover. */
function Marquee({ items, reverse = false, speed = 45, itemClass = '', dividerClass = '' }) {
  const half = [...items, ...items, ...items];
  const full = [...half, ...half];
  return (
    <div className="fc-marquee" role="presentation">
      <div
        className="fc-marquee-track"
        style={{ animationDuration: `${speed}s`, animationDirection: reverse ? 'reverse' : 'normal' }}
      >
        {full.map((item, i) => (
          <span
            key={i}
            aria-hidden={i >= items.length ? 'true' : undefined}
            className={`flex items-center shrink-0 whitespace-nowrap ${itemClass}`}
          >
            {item}
            <span className={`mx-6 sm:mx-8 w-1.5 h-1.5 rotate-45 shrink-0 ${dividerClass}`} />
          </span>
        ))}
      </div>
    </div>
  );
}

function ReviewerRow({ rev }) {
  return (
    <div className="flex items-center gap-3">
      <img
        src={
          rev.consumer_avatar ||
          `https://api.dicebear.com/7.x/initials/svg?seed=${rev.consumer_name || 'Buyer'}`
        }
        alt={rev.consumer_name || 'Reviewer'}
        className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB]"
      />
      <div>
        <div className="font-semibold text-sm text-[#1F2937]">{rev.consumer_name}</div>
        <div className="text-xs text-[#64748B]">{rev.role_desc || 'Verified Purchaser'}</div>
      </div>
    </div>
  );
}

function ReviewMeta({ rev }) {
  return (
    <div className="flex items-center justify-between gap-3">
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
  );
}

const HERO_MARQUEE = [
  'Direct from the farm',
  '0% broker fee',
  '100% of the listed price goes to the grower',
  'Verified producers',
  'Live 5-stage order tracking',
  'Harvested fresh, delivered in 24–48 hours',
  'Save 25% to 40% against retail',
];

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */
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
  const railRef = useRef(null);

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
      toast('Please sign in to track your direct farm orders.');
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

  const scrollRail = (dir) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(300, el.clientWidth * 0.8), behavior: 'smooth' });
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

  const steps = [
    {
      n: '01',
      tag: 'Producer',
      title: 'Farmer lists products',
      body: 'Verified farmers publish fresh harvests with harvest dates, available stock, and transparent farm-gate prices per unit.',
      perk: '0% broker fee',
      actionLabel: 'Join as Farmer',
      to: '/register?role=farmer',
    },
    {
      n: '02',
      tag: 'Buyer',
      title: 'Consumer orders directly',
      body: 'Households and restaurants inspect farm origin, compare direct prices against retail benchmarks, and place orders directly.',
      perk: 'Save up to 38%',
      actionLabel: 'Explore Marketplace',
      to: '/marketplace',
    },
    {
      n: '03',
      tag: 'Logistics',
      title: 'Fresh produce gets delivered',
      body: 'Growers harvest fresh upon confirmation and dispatch directly to your doorstep within 24–48 hours with live tracking.',
      perk: 'Live tracking',
      actionLabel: 'Track Orders',
      onClick: handleTrackOrdersClick,
    },
  ];

  // Ticker built from the same commodity data the calculator uses
  const tickerItems = calcCrops.map((c) => (
    <span key={c.id} className="flex items-baseline gap-2.5">
      <span className="text-sm font-semibold text-[#1F2937]">{c.name}</span>
      <span className="text-sm font-bold text-[#176B45]">
        ₹{c.farmerPrice}/{c.unit}
      </span>
      <span className="text-xs text-[#94A3B8] line-through">₹{c.middlemanPrice}</span>
    </span>
  ));

  const [featuredReview, ...otherReviews] = reviews;

  const railItemClass =
    'basis-[86%] sm:basis-[47%] lg:basis-[calc(33.333%-1rem)] shrink-0 snap-start';

  return (
    <div className="fc-home bg-white" style={{ overflowX: 'clip' }}>
      <style>{HOME_CSS}</style>

      {/* ===================================================================== */}
      {/* 1. HERO                                                               */}
      {/* ===================================================================== */}
      <section className="bg-white pt-10 pb-14 sm:pt-14 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left: statement */}
            <div className="lg:col-span-7 space-y-7">
              <Reveal from="down">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9F5EE] border border-[#176B45]/15 text-[#176B45] text-xs font-semibold">
                  <span className="relative flex w-2 h-2">
                    <span className="absolute inline-flex w-full h-full rounded-full bg-[#176B45] opacity-50 animate-ping" />
                    <span className="relative inline-flex w-2 h-2 rounded-full bg-[#176B45]" />
                  </span>
                  <span>Direct-to-Consumer Agricultural Marketplace</span>
                </div>
              </Reveal>

              <Reveal from="left" delay={90}>
                <h1 className="fc-display text-5xl sm:text-6xl xl:text-7xl text-[#17261F] leading-[0.98]">
                  Connecting Farmers Directly to Consumers
                </h1>
              </Reveal>

              <Reveal from="left" delay={180}>
                <p className="text-lg sm:text-xl text-[#5B6B63] leading-relaxed max-w-lg">
                  Discover fresh farm produce, support local farmers, and enjoy fair prices without unnecessary intermediaries.
                </p>
              </Reveal>

              <Reveal from="up" delay={270}>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link to="/marketplace">
                    <Button size="lg" className="w-full sm:w-auto group">
                      <ShoppingBag className="w-4 h-4" />
                      <span>Explore Marketplace</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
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
              </Reveal>
            </div>

            {/* Right: leaf-cornered photograph with a hanging price tag */}
            <Reveal from="right" delay={150} className="lg:col-span-5">
              <div className="relative">
                <div
                  className="hidden lg:block absolute -top-5 -right-5 w-3/4 h-3/4 bg-[#E9F5EE] rounded-tr-[4rem] rounded-bl-lg"
                  aria-hidden="true"
                />

                <div className="relative aspect-[4/3] lg:aspect-[4/5] overflow-hidden bg-[#F8FAF9] rounded-tl-[3.5rem] rounded-br-[3.5rem] rounded-tr-xl rounded-bl-xl">
                  <img
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80"
                    alt="Fresh organic produce harvested directly from verified farms"
                    className="fc-kenburns w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-white/95 backdrop-blur px-3 py-1.5 rounded-lg border border-[#E5E7EB] shadow-sm flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#176B45]" />
                    <div className="text-[11px] leading-tight">
                      <div className="font-semibold text-[#1F2937]">Ramesh Patil • Nashik</div>
                      <div className="text-[#64748B]">Verified Organic Grower</div>
                    </div>
                  </div>
                </div>

                {/* Hanging produce price tag */}
                <div className="fc-swing absolute z-10 left-3 -bottom-8 sm:left-6 lg:-left-12 lg:-bottom-6 w-[17.5rem] sm:w-80">
                  <div className="relative bg-white rounded-xl border border-[#E5E7EB] shadow-[0_22px_40px_-18px_rgba(15,23,42,0.35)] pl-9 pr-4 py-4">
                    <span
                      className="absolute left-3 top-3.5 w-3 h-3 rounded-full bg-[#F4F7F5] border border-[#CBD5E1]"
                      aria-hidden="true"
                    />
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-[#1F2937]">Desi Organic Tomatoes</span>
                          <Badge variant="brand">Save 38%</Badge>
                        </div>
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
            </Reveal>
          </div>

          {/* Ledger strip: platform stats */}
          <div className="mt-20 lg:mt-24">
            {loadingStats ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#17261F]/15 border-y-2 border-[#17261F] animate-pulse">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-24 bg-white" />
                ))}
              </div>
            ) : (
              <Reveal from="up">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#17261F]/15 border-y-2 border-[#17261F]">
                  {[
                    { v: stats?.registered_farmers ?? 4, suffix: '+', label: 'Verified Farmers' },
                    { v: stats?.total_products ?? 9, suffix: '+', label: 'Active Harvests' },
                    { v: stats?.orders_completed ?? 2, suffix: '+', label: 'Orders Delivered' },
                    {
                      v: stats?.avg_farmer_earnings_increase_percent ?? 38,
                      prefix: '+',
                      suffix: '%',
                      label: 'Farmer Margin Gain',
                      accent: true,
                    },
                  ].map((s) => (
                    <div key={s.label} className="bg-white px-4 sm:px-6 py-6 flex flex-col gap-1">
                      <div
                        className={`fc-display text-4xl sm:text-5xl tabular-nums ${
                          s.accent ? 'text-[#176B45]' : 'text-[#17261F]'
                        }`}
                      >
                        <AnimatedNumber value={s.v} prefix={s.prefix} suffix={s.suffix} />
                      </div>
                      <div className="text-sm text-[#64748B] font-medium">{s.label}</div>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}
          </div>

          {/* Category pills */}
          {categories.length > 0 && (
            <div className="mt-10">
              <Reveal from="down">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-[#1F2937]">Browse by Harvest Category</span>
                  <Link
                    to="/marketplace"
                    className="text-xs font-semibold text-[#176B45] hover:underline flex items-center gap-1"
                  >
                    <span>Full Directory</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </Reveal>
              <div className="flex flex-wrap gap-2.5">
                {categories.map((cat, i) => (
                  <Reveal key={cat.name} from="down" delay={i * 70}>
                    <Link
                      to={`/marketplace?category=${encodeURIComponent(cat.name)}`}
                      className="group flex items-center gap-3 pl-1.5 pr-4 py-1.5 rounded-full bg-white border border-[#D9E1DC] hover:border-[#176B45] hover:bg-[#E9F5EE] transition-colors"
                    >
                      <img
                        src={cat.image}
                        alt={cat.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80';
                        }}
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                      />
                      <div className="leading-tight">
                        <div className="text-xs font-semibold text-[#1F2937] group-hover:text-[#176B45]">
                          {cat.name}
                        </div>
                        <div className="text-[11px] text-[#64748B]">{cat.product_count || 0} items</div>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* MARQUEE 1: platform promises */}
      <section aria-label="Platform highlights" className="bg-[#176B45] py-5 border-y border-[#125537]">
        <Marquee
          items={HERO_MARQUEE}
          speed={55}
          itemClass="fc-display text-lg sm:text-xl text-white"
          dividerClass="bg-[#7FD1A5]"
        />
      </section>

      {/* ===================================================================== */}
      {/* 2. HOW IT WORKS: sticky intro + ruled step list                        */}
      {/* ===================================================================== */}
      <section id="how-it-works" className="bg-[#F8FAF9] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <Reveal from="left" className="lg:col-span-4 lg:sticky lg:top-28 self-start space-y-4">
            <Badge variant="brand">Transparent Supply Chain</Badge>
            <h2 className="fc-display text-4xl sm:text-5xl text-[#17261F] leading-[1.02]">
              How FarmConnect Works
            </h2>
            <p className="text-base text-[#64748B] leading-relaxed">
              Traditional produce passes through 4 to 6 intermediaries before reaching your kitchen. FarmConnect simplifies it into three direct steps.
            </p>
          </Reveal>

          <div className="lg:col-span-8 border-b border-[#17261F]/15">
            {steps.map((s, i) => (
              <Reveal key={s.n} from="right" delay={i * 120} className="group">
                <div className="grid grid-cols-[auto_1fr] sm:grid-cols-[7.5rem_1fr_11rem] gap-x-6 gap-y-4 py-8 sm:py-10 px-2 sm:px-4 -mx-2 sm:-mx-4 border-t border-[#17261F]/15 transition-colors duration-300 group-hover:bg-white">
                  <span className="fc-display fc-outline text-6xl sm:text-7xl leading-none">{s.n}</span>

                  <div className="space-y-2.5">
                    <Badge variant="neutral">{s.tag}</Badge>
                    <h3 className="fc-display text-2xl text-[#17261F]">{s.title}</h3>
                    <p className="text-sm sm:text-base text-[#64748B] leading-relaxed max-w-md">{s.body}</p>
                  </div>

                  <div className="col-span-2 sm:col-span-1 flex sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-3 text-xs sm:pl-5 sm:border-l border-[#17261F]/15">
                    <span className="text-[#16A34A] font-semibold flex items-center gap-1.5 text-sm">
                      <CheckCircle2 className="w-4 h-4" /> {s.perk}
                    </span>
                    {s.to ? (
                      <Link
                        to={s.to}
                        className="font-semibold text-sm text-[#176B45] hover:underline flex items-center gap-1"
                      >
                        {s.actionLabel} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={s.onClick}
                        className="font-semibold text-sm text-[#176B45] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {s.actionLabel} <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. TODAY'S FRESH HARVESTS: snap-scroll rail                            */}
      {/* ===================================================================== */}
      <section className="bg-white py-16 sm:py-24 border-b border-[#F0F2F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <Reveal from="left" className="space-y-3 max-w-xl">
              <Badge variant="brand">Direct From Local Growers</Badge>
              <h2 className="fc-display text-4xl sm:text-5xl text-[#17261F] leading-[1.02]">
                Today&apos;s Fresh Farm Harvests
              </h2>
              <p className="text-base text-[#64748B]">
                Verified farmer listings with transparent farm-gate pricing and live stock availability.
              </p>
            </Reveal>

            <Reveal from="right" className="flex items-center gap-4">
              <Link
                to="/marketplace"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B45] hover:text-[#125537] shrink-0"
              >
                <span>View all products</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollRail(-1)}
                  aria-label="Scroll harvests left"
                  className="w-11 h-11 rounded-full border border-[#D9E1DC] flex items-center justify-center text-[#17261F] hover:bg-[#176B45] hover:border-[#176B45] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail(1)}
                  aria-label="Scroll harvests right"
                  className="w-11 h-11 rounded-full border border-[#D9E1DC] flex items-center justify-center text-[#17261F] hover:bg-[#176B45] hover:border-[#176B45] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </Reveal>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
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
            <div
              ref={railRef}
              className="fc-noscroll flex gap-6 overflow-x-auto snap-x snap-mandatory pb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
            >
              {featuredProducts.map((product, i) => (
                <Reveal
                  key={product.id || product._id}
                  from="down"
                  delay={(i % 3) * 120}
                  className={railItemClass}
                >
                  <ProductCard product={product} />
                </Reveal>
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

      {/* ===================================================================== */}
      {/* 4. AGRICULTURAL ECONOMICS: dark section, full-width split bars         */}
      {/* ===================================================================== */}
      <section id="impact" className="bg-[#0E3F2B] text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16 items-end">
            <Reveal from="left" className="lg:col-span-7 space-y-4">
              <Badge variant="brand">Agricultural Economics</Badge>
              <h2 className="fc-display text-4xl sm:text-5xl leading-[1.02]">
                Why Direct Selling Transforms Farm &amp; Household Economics
              </h2>
            </Reveal>
            <Reveal from="right" className="lg:col-span-5">
              <p className="text-base text-white/70 leading-relaxed">
                By removing multi-tier auction brokers and wholesale markups, value flows directly to the farmer and savings stay with the buyer.
              </p>
            </Reveal>
          </div>

          <div>
            {/* Traditional chain */}
            <Reveal from="left">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 py-9 border-t border-white/15">
                <div className="lg:col-span-4 space-y-2.5">
                  <h3 className="fc-display text-2xl">Traditional Supply Chain</h3>
                  <p className="text-sm text-white/60">4–6 intermediaries between farm &amp; retail</p>
                  <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-[#DC2626]/20 text-[#FCA5A5] border border-[#DC2626]/40">
                    High Markup
                  </span>
                </div>
                <div className="lg:col-span-8 space-y-4">
                  <SplitBar
                    segments={[
                      { pct: 28, label: '~28%', className: 'bg-[#CBD5E1] text-[#17261F]' },
                      { pct: 72, label: '~72%', className: 'bg-[#DC2626]/85 text-white' },
                    ]}
                  />
                  <div className="grid text-xs text-white/70" style={{ gridTemplateColumns: '28% 72%' }}>
                    <span className="pr-2">Farmer net share</span>
                    <span>Mandi agents, wholesalers &amp; retailers</span>
                  </div>
                  <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-white/65 pt-2">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/40 mt-2 shrink-0" />
                      <span>Growers face arbitrary commission cuts and delayed settlements.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/40 mt-2 shrink-0" />
                      <span>Produce spends 5–10 days in cold storage and transit hubs.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Reveal>

            {/* FarmConnect direct */}
            <Reveal from="right">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 py-9 border-y border-white/15">
                <div className="lg:col-span-4 space-y-2.5">
                  <h3 className="fc-display text-2xl">FarmConnect Direct Model</h3>
                  <p className="text-sm text-white/60">Direct farm-to-buyer digital settlement</p>
                  <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-[#2FBF7F]/15 text-[#7FE0B0] border border-[#2FBF7F]/40">
                    100% Transparent
                  </span>
                </div>
                <div className="lg:col-span-8 space-y-5">
                  <div className="space-y-2">
                    <SplitBar
                      segments={[
                        { pct: 100, label: '100% of listed price', className: 'bg-[#2FBF7F] text-[#06281B]' },
                      ]}
                    />
                    <div className="text-xs text-white/70">Direct farmer crop payout</div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/70">Average consumer retail savings</span>
                      <span className="font-bold text-[#7FE0B0]">25% – 40% saved</span>
                    </div>
                    <FillBar
                      pct={38}
                      delay={200}
                      trackClass="w-full h-2 bg-white/10 rounded-full overflow-hidden"
                      fillClass="h-full bg-[#2FBF7F] rounded-full"
                    />
                  </div>

                  <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-white/85 pt-2">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#7FE0B0] shrink-0 mt-0.5" />
                      <span>Farmers set their own fair prices and receive 100% of crop value.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#7FE0B0] shrink-0 mt-0.5" />
                      <span>Dispatched fresh within 24 hours with full origin &amp; fee transparency.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Two audiences, joined like double doors */}
          <div className="grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden">
            <Reveal from="left" className="h-full">
              <div className="h-full bg-[#176B45] p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-[#9FE3BD]">For Farmers &amp; Cooperatives</div>
                  <h3 className="fc-display text-2xl sm:text-3xl leading-tight">
                    Higher Earnings &amp; Direct Buyer Relationships
                  </h3>
                  <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                    Eliminate mandi brokerage deductions, manage live harvest inventory, and track payouts directly from your dashboard.
                  </p>
                </div>
                <div>
                  <Button variant="secondary" size="sm" onClick={handleFarmerDashboardClick}>
                    <span>
                      {isAuthenticated && role === 'farmer' ? 'Open Farmer Dashboard' : 'Explore Farmer Portal'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Reveal>

            <Reveal from="right" className="h-full">
              <div className="h-full bg-white text-[#1F2937] p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-[#176B45]">For Households &amp; Restaurants</div>
                  <h3 className="fc-display text-2xl sm:text-3xl leading-tight text-[#17261F]">
                    Fresh Morning Produce at Honest Prices
                  </h3>
                  <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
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
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* MARQUEE 2: farm-gate vs retail ticker */}
      <section aria-label="Farm-gate price ticker" className="bg-white py-5 border-b border-[#E5E7EB]">
        <Marquee items={tickerItems} reverse speed={60} dividerClass="bg-[#176B45]/40" />
      </section>

      {/* ===================================================================== */}
      {/* 5. CALCULATOR: ledger on the left, bill slip on the right              */}
      {/* ===================================================================== */}
      <section id="price-transparency" className="bg-[#F4F7F5] py-16 sm:py-24 border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16 items-end mb-12">
            <Reveal from="left" className="lg:col-span-7 space-y-4">
              <Badge variant="brand">Interactive Price Calculator</Badge>
              <h2 className="fc-display text-4xl sm:text-5xl text-[#17261F] leading-[1.02]">
                Middleman Margin &amp; Savings Calculator
              </h2>
            </Reveal>
            <Reveal from="right" className="lg:col-span-5">
              <p className="text-base text-[#64748B] leading-relaxed">
                Select a commodity and purchase quantity to calculate real-time consumer savings and direct farmer payouts.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: ledger + quantity */}
            <Reveal from="left" className="lg:col-span-7 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[#1F2937] mb-3">
                  1. Select Agricultural Produce
                </label>
                <div className="bg-white border border-[#D9E1DC] rounded-xl overflow-hidden">
                  <div className="grid grid-cols-[1fr_5.5rem_5.5rem] gap-x-3 px-4 py-2.5 text-xs font-semibold text-[#64748B] bg-[#F8FAF9] border-b border-[#E5E7EB]">
                    <span>Produce</span>
                    <span className="text-right">Farm price</span>
                    <span className="text-right">Retail</span>
                  </div>
                  {calcCrops.map((crop) => {
                    const active = selectedCropId === crop.id;
                    return (
                      <button
                        type="button"
                        key={crop.id}
                        onClick={() => setSelectedCropId(crop.id)}
                        aria-pressed={active}
                        className={`w-full grid grid-cols-[1fr_5.5rem_5.5rem] gap-x-3 items-center px-4 py-3 text-left border-b border-[#F0F2F0] last:border-b-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E9F5EE] shadow-[inset_4px_0_0_#176B45]'
                            : 'bg-white hover:bg-[#F8FAF9]'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className={`fc-display w-8 h-8 rounded-md flex items-center justify-center text-sm shrink-0 transition-colors ${
                              active ? 'bg-[#176B45] text-white' : 'bg-[#EEF3F0] text-[#176B45]'
                            }`}
                            aria-hidden="true"
                          >
                            {crop.name.charAt(0)}
                          </span>
                          <span
                            className={`text-sm font-semibold truncate ${
                              active ? 'text-[#176B45]' : 'text-[#1F2937]'
                            }`}
                          >
                            {crop.name}
                          </span>
                        </span>
                        <span className="text-right text-sm font-bold text-[#176B45] tabular-nums">
                          ₹{crop.farmerPrice}
                          <span className="text-[11px] font-medium text-[#64748B]">/{crop.unit}</span>
                        </span>
                        <span className="text-right text-sm text-[#94A3B8] line-through tabular-nums">
                          ₹{crop.middlemanPrice}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 bg-white p-5 rounded-xl border border-[#D9E1DC]">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-[#1F2937]">2. Quantity</label>
                  <span className="text-sm font-semibold text-[#176B45] bg-[#E9F5EE] px-3 py-1 rounded-md tabular-nums">
                    {validQty} {currentCrop.unit}
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="100"
                  value={validQty}
                  onChange={(e) => setCalcQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  aria-label="Quantity"
                  className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#176B45]"
                />

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {[5, 10, 25, 50, 100].map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setCalcQuantity(preset)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        validQty === preset
                          ? 'bg-[#176B45] text-white'
                          : 'bg-[#F8FAF9] border border-[#E5E7EB] text-[#64748B] hover:text-[#1F2937]'
                      }`}
                    >
                      {preset} {currentCrop.unit}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#64748B] leading-relaxed">
                <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  Traditional retail prices (₹{currentCrop.middlemanPrice}/{currentCrop.unit}) reflect typical urban supermarket and mandi broker spreads.
                </span>
              </div>
            </Reveal>

            {/* Right: bill slip + chart */}
            <Reveal from="right" delay={120} className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
              <div className="relative bg-white border border-[#D9E1DC] rounded-2xl shadow-[0_24px_44px_-24px_rgba(15,23,42,0.3)]">
                <div className="px-6 pt-6 pb-5 flex items-start justify-between gap-3">
                  <div>
                    <h4 className="fc-display text-xl text-[#17261F]">{currentCrop.name}</h4>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {validQty} {currentCrop.unit} direct harvest calculation
                    </p>
                  </div>
                  <Badge variant="success">Save {savingsPercentage}%</Badge>
                </div>

                <div className="relative" aria-hidden="true">
                  <div className="border-t-2 border-dashed border-[#D9E1DC]" />
                  <span className="absolute -left-3 -top-3 w-6 h-6 rounded-full bg-[#F4F7F5]" />
                  <span className="absolute -right-3 -top-3 w-6 h-6 rounded-full bg-[#F4F7F5]" />
                </div>

                <div className="px-6 py-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#1F2937]">FarmConnect Direct</div>
                      <div className="text-xs text-[#64748B]">
                        ₹{currentCrop.farmerPrice}/{currentCrop.unit}
                      </div>
                    </div>
                    <div className="fc-display text-2xl text-[#176B45] tabular-nums">
                      <AnimatedNumber value={directCost} prefix="₹" duration={500} />
                    </div>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#1F2937]">Traditional Retail</div>
                      <div className="text-xs text-[#64748B]">
                        ₹{currentCrop.middlemanPrice}/{currentCrop.unit}
                      </div>
                    </div>
                    <div className="fc-display text-2xl text-[#94A3B8] line-through tabular-nums">
                      <AnimatedNumber value={traditionalCost} prefix="₹" duration={500} />
                    </div>
                  </div>
                </div>

                <div className="relative" aria-hidden="true">
                  <div className="border-t-2 border-dashed border-[#D9E1DC]" />
                  <span className="absolute -left-3 -top-3 w-6 h-6 rounded-full bg-[#F4F7F5]" />
                  <span className="absolute -right-3 -top-3 w-6 h-6 rounded-full bg-[#F4F7F5]" />
                </div>

                <div className="px-6 py-6 bg-[#E9F5EE] rounded-b-2xl flex items-end justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-[#176B45]">Net Savings</div>
                    <div className="text-xs text-[#176B45]/80 mt-0.5">Farmer gets ₹{totalPaidToFarmer}</div>
                  </div>
                  <div className="fc-display text-4xl text-[#176B45] tabular-nums leading-none">
                    <AnimatedNumber value={estimatedSavings} prefix="₹" duration={500} />
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-[#D9E1DC]">
                <div className="text-xs font-semibold text-[#64748B] mb-3">Cost &amp; Savings Visualization (₹)</div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `₹${v}`}
                      />
                      <Tooltip
                        formatter={(v) => [`₹${v}`, 'Amount']}
                        contentStyle={{ borderRadius: '10px', border: '1px solid #E5E7EB', fontSize: '12px' }}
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

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. TESTIMONIALS: one featured voice + a ruled side column              */}
      {/* ===================================================================== */}
      <section className="bg-white py-16 sm:py-24 border-b border-[#F0F2F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal
            from="down"
            className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12"
          >
            <div className="max-w-xl space-y-3">
              <h2 className="fc-display text-4xl sm:text-5xl text-[#17261F] leading-[1.02]">
                Trusted by Growers &amp; Households
              </h2>
              <p className="text-base text-[#64748B]">
                Verified reviews from direct farm purchasers and partner agricultural producers.
              </p>
            </div>
            <div className="self-start sm:self-auto">
              <Badge variant="brand">Community Feedback</Badge>
            </div>
          </Reveal>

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
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              <Reveal
                from="left"
                className={otherReviews.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}
              >
                <figure className="relative h-full bg-[#F4F7F5] rounded-2xl p-7 sm:p-10 flex flex-col justify-between gap-8 overflow-hidden">
                  <span
                    className="fc-display absolute -top-6 right-6 text-[11rem] leading-none text-[#176B45]/10 select-none"
                    aria-hidden="true"
                  >
                    &rdquo;
                  </span>
                  <div className="relative space-y-6">
                    <ReviewMeta rev={featuredReview} />
                    <blockquote
                      className="fc-display text-2xl sm:text-3xl leading-snug text-[#17261F]"
                      style={{ fontWeight: 600 }}
                    >
                      &ldquo;{featuredReview.comment}&rdquo;
                    </blockquote>
                    {featuredReview.product_title && (
                      <div className="text-xs font-medium text-[#176B45] bg-white px-2.5 py-1.5 rounded-lg inline-block border border-[#176B45]/15">
                        Harvest: {featuredReview.product_title}
                      </div>
                    )}
                  </div>
                  <div className="relative pt-5 border-t border-[#17261F]/15">
                    <ReviewerRow rev={featuredReview} />
                  </div>
                </figure>
              </Reveal>

              {otherReviews.length > 0 && (
                <div className="lg:col-span-5 flex flex-col gap-8">
                  {otherReviews.map((rev, idx) => (
                    <Reveal
                      key={rev._id || rev.id || idx}
                      from={idx % 2 === 0 ? 'right' : 'down'}
                      delay={idx * 140}
                    >
                      <figure className="border-t-2 border-[#17261F] pt-5 space-y-4">
                        <ReviewMeta rev={rev} />
                        <p className="text-base text-[#1F2937] leading-relaxed">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                        {rev.product_title && (
                          <div className="text-xs font-medium text-[#176B45] bg-[#E9F5EE] px-2.5 py-1.5 rounded-lg inline-block">
                            Harvest: {rev.product_title}
                          </div>
                        )}
                        <ReviewerRow rev={rev} />
                      </figure>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Reveal from="up">
              <Card className="text-center py-8 text-sm text-[#64748B]">
                Verified reviews will appear here as orders are delivered.
              </Card>
            </Reveal>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 7. TRUST: ruled four-column band                                       */}
      {/* ===================================================================== */}
      <section className="bg-[#F8FAF9] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#C9D5CE] border-y-2 border-[#17261F]">
            {trustPillars.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.id} from="down" delay={i * 110} className="bg-[#F8FAF9]">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTrustModal({
                        title: item.modalTitle,
                        icon: Icon,
                        desc: item.desc,
                        benefit: item.benefit,
                      })
                    }
                    className="group relative w-full h-full text-left px-6 py-8 cursor-pointer flex flex-col gap-4 hover:bg-white transition-colors"
                  >
                    <ArrowUpRight className="absolute top-6 right-6 w-5 h-5 text-[#176B45] opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
                    <div className="w-11 h-11 rounded-full bg-[#E9F5EE] text-[#176B45] flex items-center justify-center group-hover:bg-[#176B45] group-hover:text-white transition-colors duration-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="fc-display text-lg text-[#17261F]">{item.title}</h4>
                      <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{item.short}</p>
                    </div>
                  </button>
                </Reveal>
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