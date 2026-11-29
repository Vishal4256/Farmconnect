import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  MapPin,
  Calendar,
  Clock,
  Leaf,
  ShoppingBag,
  Check,
  Star,
  Heart,
  Package,
  Scale,
} from 'lucide-react';
import { productsAPI, consumerAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { Breadcrumb, Button, Badge, Card, EmptyState, Skeleton } from '../components/ui';
import toast from 'react-hot-toast';

export default function ProductDetailPage({ onOpenCalculator }) {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated, role } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  // Review form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadProductDetail() {
      setLoading(true);
      setSelectedImage(0);
      setQuantity(1);
      try {
        const res = await productsAPI.getById(id);
        const prodData = res.data;
        setProduct(prodData);
        setInWishlist(!!prodData.is_in_wishlist);

        const [revRes, relRes] = await Promise.all([
          productsAPI.getReviews(id),
          productsAPI.getAll({ category: prodData.category }),
        ]);
        setReviews(revRes.data || []);
        const currentId = prodData.id || prodData._id;
        const relFiltered = (relRes.data || [])
          .filter((p) => (p.id || p._id) !== currentId && Number(p.available_stock || 0) > 0)
          .slice(0, 3);
        setRelatedProducts(relFiltered);
      } catch (err) {
        console.error(err);
        toast.error('Could not load product details.');
      } finally {
        setLoading(false);
      }
    }
    loadProductDetail();
  }, [id]);

  const handleAddToCart = async () => {
    setAdding(true);
    const success = await addToCart(product, quantity);
    setAdding(false);
    if (success) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save crops to your wishlist.');
      return;
    }
    if (role !== 'consumer') {
      toast.error('Wishlist is available for consumer buyer accounts.');
      return;
    }
    try {
      setTogglingWishlist(true);
      const res = await consumerAPI.toggleWishlist(id);
      const added = res.data?.in_wishlist ?? !inWishlist;
      setInWishlist(added);
      toast.success(added ? `Saved '${product.title}' to wishlist` : 'Removed from wishlist');
    } catch (err) {
      toast.error('Could not update wishlist.');
    } finally {
      setTogglingWishlist(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to submit a review.');
      return;
    }
    if (!newComment.trim()) {
      toast.error('Please write a short review comment.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await productsAPI.addReview({
        product_id: id,
        rating: newRating,
        comment: newComment.trim(),
      });
      setReviews([res.data, ...reviews]);
      setNewComment('');
      toast.success('Thank you! Review posted.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white min-h-screen py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Skeleton className="h-4 w-64" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <Skeleton className="lg:col-span-5 aspect-square rounded-xl" />
            <div className="lg:col-span-7 space-y-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Product not found"
          description="The requested harvest listing could not be found or has been removed."
          action={
            <Link to="/marketplace">
              <Button size="sm">Return to Marketplace</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const directPrice = Number(product.price_per_unit || 0);
  const marketPrice = Number(product.market_price || Math.round(directPrice * 1.38));
  const savingsPerUnit = Math.max(0, marketPrice - directPrice);
  const savingsPercent = marketPrice > 0 ? Math.round((savingsPerUnit / marketPrice) * 100) : 0;
  const images =
    product.images && product.images.length > 0
      ? product.images
      : ['https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80'];

  const breakdown = product.transparent_breakdown || {
    farmer_base_price: directPrice,
    platform_maintenance_fee: Math.round(directPrice * 0.03 * 100) / 100,
    logistics_delivery_flat: 25.0,
    total_consumer_estimate: directPrice + Math.round(directPrice * 0.03 * 100) / 100,
    estimated_traditional_retail: marketPrice,
    middleman_cut_eliminated: savingsPerUnit,
  };

  const stock = Number(product.available_stock || 0);

  return (
    <div className="bg-white min-h-screen">
      {/* Upper Showcase */}
      <section className="border-b border-[#F0F2F0] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Breadcrumb
            items={[
              { label: 'Marketplace', to: '/marketplace' },
              ...(product.category
                ? [{ label: product.category, to: `/marketplace?category=${encodeURIComponent(product.category)}` }]
                : []),
              { label: product.title },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Image Gallery */}
            <div className="lg:col-span-5 space-y-3">
              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#F8FAF9] border border-[#E5E7EB]">
                <img
                  src={images[selectedImage] || images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />

                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  {product.is_organic && (
                    <span className="inline-flex items-center gap-1 bg-white/95 text-[#176B45] text-xs font-semibold px-2.5 py-1 rounded-full border border-[#E5E7EB]">
                      <Leaf className="w-3.5 h-3.5 text-[#229665]" />
                      100% Organic
                    </span>
                  )}
                  {savingsPercent > 0 && (
                    <span className="bg-[#176B45] text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                      Save {savingsPercent}%
                    </span>
                  )}
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`w-18 h-18 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                        selectedImage === idx
                          ? 'border-[#176B45]'
                          : 'border-[#E5E7EB] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Pricing, Stock, Purchase & Farmer */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="brand">{product.category || 'Agricultural'}</Badge>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#1F2937]">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{product.rating || '5.0'}</span>
                    <span className="text-[#64748B] font-normal">({reviews.length} reviews)</span>
                  </div>
                  {stock > 0 ? (
                    <Badge variant="success" dot>
                      In Stock ({stock} {product.unit || 'kg'})
                    </Badge>
                  ) : (
                    <Badge variant="error">Out of Stock</Badge>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  {product.title}
                </h1>

                <p className="text-sm text-[#64748B] leading-relaxed">{product.description}</p>
              </div>

              {/* Price Comparison Box */}
              <div className="p-5 rounded-xl bg-[#F8FAF9] border border-[#E5E7EB] space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-[#64748B]">Direct Farmer Price</div>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-3xl font-extrabold text-[#176B45] font-['Plus_Jakarta_Sans']">
                        ₹{directPrice}
                      </span>
                      <span className="text-sm text-[#64748B]">/ {product.unit || 'kg'}</span>
                    </div>
                  </div>

                  {marketPrice > directPrice && (
                    <div className="text-left sm:text-right">
                      <div className="text-xs text-[#64748B]">Traditional Market Price</div>
                      <div className="flex items-center sm:justify-end gap-2 mt-0.5">
                        <span className="text-base font-semibold text-[#94A3B8] line-through">
                          ₹{marketPrice}/{product.unit || 'kg'}
                        </span>
                        <Badge variant="success">Save ₹{savingsPerUnit} ({savingsPercent}%)</Badge>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="text-[#1F2937] font-medium">
                    100% of the ₹{directPrice} base price goes directly to the grower.
                  </span>
                  <button
                    type="button"
                    onClick={onOpenCalculator}
                    className="inline-flex items-center gap-1 font-semibold text-[#176B45] hover:underline cursor-pointer shrink-0"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    Inspect Margin Breakdown
                  </button>
                </div>
              </div>

              {/* Harvest Metadata Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                  <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                    <Calendar className="w-3.5 h-3.5 text-[#176B45]" />
                    <span>Harvest Date</span>
                  </div>
                  <div className="text-sm font-semibold text-[#1F2937] mt-1">
                    {product.harvest_date || 'Harvested Fresh'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                  <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                    <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Natural Shelf Life</span>
                  </div>
                  <div className="text-sm font-semibold text-[#1F2937] mt-1">
                    {product.expiry_days ? `${product.expiry_days} Days Fresh` : '7 Days'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                  <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                    <Package className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Available Stock</span>
                  </div>
                  <div className="text-sm font-semibold text-[#1F2937] mt-1">
                    {stock > 0 ? `${stock} ${product.unit || 'kg'}` : 'Out of Stock'}
                  </div>
                </div>
              </div>

              {/* Quantity Stepper + Add to Cart + Wishlist */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <div className="flex items-center justify-between border border-[#E5E7EB] rounded-[10px] p-1 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-9 rounded-lg hover:bg-[#F8FAF9] font-bold text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="w-20 text-center font-semibold text-sm text-[#1F2937]">
                    {quantity} <span className="text-xs text-[#64748B] font-normal">{product.unit || 'kg'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(stock > 0 ? Math.min(stock, quantity + 1) : quantity + 1)}
                    className="w-10 h-9 rounded-lg hover:bg-[#F8FAF9] font-bold text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <Button
                  size="lg"
                  loading={adding}
                  disabled={stock <= 0}
                  onClick={handleAddToCart}
                  className="flex-1"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added {quantity} {product.unit || 'kg'} to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart • ₹{Math.round(directPrice * quantity)}</span>
                    </>
                  )}
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  loading={togglingWishlist}
                  onClick={handleToggleWishlist}
                  aria-label="Wishlist"
                  className={inWishlist ? 'border-red-200 bg-red-50 text-[#DC2626] hover:bg-red-100' : ''}
                >
                  <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current text-[#DC2626]' : ''}`} />
                  <span className="sm:hidden lg:inline">{inWishlist ? 'Saved' : 'Wishlist'}</span>
                </Button>
              </div>

              {/* Farmer Profile Card */}
              {product.farmer && (
                <Card padding="p-4" className="bg-[#F8FAF9]">
                  <div className="flex items-start gap-3.5">
                    <img
                      src={
                        product.farmer.avatar ||
                        `https://api.dicebear.com/7.x/initials/svg?seed=${product.farmer.name}`
                      }
                      alt={product.farmer.name}
                      className="w-12 h-12 rounded-xl object-cover border border-[#E5E7EB] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-[#1F2937] text-sm font-['Plus_Jakarta_Sans']">
                            {product.farmer.name}
                          </h4>
                          {product.farmer.is_verified && (
                            <Badge variant="brand">
                              <ShieldCheck className="w-3 h-3" /> Verified Producer
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-[#1F2937] flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {product.farmer.rating || 4.9}
                        </span>
                      </div>
                      <div className="text-xs text-[#64748B] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#176B45] shrink-0" />
                        <span>
                          {product.farmer.farm_name} • {product.farmer.location}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] leading-relaxed pt-0.5">
                        {product.farmer.bio ||
                          'Dedicated to sustainable, chemical-free direct farm cultivation.'}
                      </p>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Price Transparency Breakdown */}
      <section className="bg-[#F8FAF9] border-b border-[#E5E7EB] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <Badge variant="brand">Price Transparency</Badge>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] mt-1.5">
                Where Every Rupee Goes
              </h2>
            </div>
            <span className="text-xs text-[#64748B]">
              Per {product.unit || 'kg'} itemized breakdown
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card padding="p-4" className="border-[#176B45]/30">
              <div className="text-xs font-semibold text-[#176B45]">1. Farmer Base Price</div>
              <div className="text-2xl font-bold text-[#1F2937] mt-1 font-['Plus_Jakarta_Sans']">
                ₹{breakdown.farmer_base_price}
              </div>
              <p className="text-xs text-[#64748B] mt-1">100% paid directly to the grower</p>
            </Card>

            <Card padding="p-4">
              <div className="text-xs font-semibold text-[#64748B]">2. Platform Operation (3%)</div>
              <div className="text-2xl font-bold text-[#1F2937] mt-1 font-['Plus_Jakarta_Sans']">
                ₹{breakdown.platform_maintenance_fee}
              </div>
              <p className="text-xs text-[#64748B] mt-1">Quality verification &amp; escrow support</p>
            </Card>

            <Card padding="p-4">
              <div className="text-xs font-semibold text-[#64748B]">3. Farm-Gate Dispatch</div>
              <div className="text-2xl font-bold text-[#1F2937] mt-1 font-['Plus_Jakarta_Sans']">
                ₹{breakdown.logistics_delivery_flat}
              </div>
              <p className="text-xs text-[#64748B] mt-1">Direct cold-chain delivery estimate</p>
            </Card>

            <Card padding="p-4">
              <div className="text-xs font-semibold text-[#16A34A]">4. Middleman Cut Eliminated</div>
              <div className="text-2xl font-bold text-[#16A34A] mt-1 font-['Plus_Jakarta_Sans']">
                ₹{breakdown.middleman_cut_eliminated} saved
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                vs ₹{breakdown.estimated_traditional_retail} traditional retail
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="bg-white border-b border-[#F0F2F0] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Customer Reviews ({reviews.length})
            </h2>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1F2937]">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{product.rating || '5.0'} / 5.0 Average</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Review Form */}
            <Card className="lg:col-span-5 bg-[#F8FAF9]">
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <h3 className="text-sm font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  Write a Review
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#64748B]">Rating:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setNewRating(num)}
                        className="cursor-pointer p-0.5"
                        aria-label={`Rate ${num} stars`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            num <= newRating ? 'fill-amber-400 text-amber-400' : 'text-[#CBD5E1]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  placeholder="Share your feedback on produce freshness, packaging, and delivery..."
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full p-3 rounded-[10px] border border-[#E5E7EB] bg-white text-sm text-[#1F2937] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#176B45]"
                />

                <Button type="submit" size="sm" loading={submittingReview}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </Button>
              </form>
            </Card>

            {/* Reviews List */}
            <div className="lg:col-span-7 space-y-3">
              {reviews.length > 0 ? (
                reviews.map((rev, index) => (
                  <Card key={rev._id || rev.id || index} padding="p-4" className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={
                            rev.consumer_avatar ||
                            `https://api.dicebear.com/7.x/initials/svg?seed=${rev.consumer_name}`
                          }
                          alt={rev.consumer_name}
                          className="w-8 h-8 rounded-full object-cover border border-[#E5E7EB]"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#1F2937]">
                              {rev.consumer_name || 'Verified Buyer'}
                            </span>
                            {rev.is_verified_buyer && (
                              <Badge variant="success">
                                <Check className="w-2.5 h-2.5" /> Verified Purchase
                              </Badge>
                            )}
                          </div>
                          <div className="text-[11px] text-[#94A3B8]">
                            {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : 'Recent'}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-0.5 text-amber-400">
                        {[...Array(rev.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                      {rev.comment}
                    </p>
                  </Card>
                ))
              ) : (
                <Card className="text-center py-8 text-xs text-[#64748B]">
                  No reviews yet for this harvest. Be the first to share your experience.
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="bg-[#F8FAF9] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Related Harvests
              </h2>
              <Link
                to="/marketplace"
                className="text-xs font-semibold text-[#176B45] hover:underline"
              >
                Browse all →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id || rel._id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
