import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  ShieldCheck,
  Calendar,
  ShoppingBag,
  Star,
  Check,
  Heart,
  Eye,
  Package,
  Leaf,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { consumerAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isAuthenticated, role } = useAuth();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [inWishlist, setInWishlist] = useState(product.is_in_wishlist || false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  const id = product.id || product._id;
  const image =
    (product.images && product.images[0]) ||
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80';

  const directPrice = Number(product.price_per_unit || 0);
  const marketPrice = Number(product.market_price || Math.round(directPrice * 1.38));
  const savings = Math.max(0, marketPrice - directPrice);
  const savingsPercent = marketPrice > 0 ? Math.round((savings / marketPrice) * 100) : 0;
  const stock = Number(product.available_stock || 0);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (stock <= 0) {
      toast.error('This harvest is currently out of stock.');
      return;
    }
    setAdding(true);
    const success = await addToCart(product, 1);
    setAdding(false);
    if (success) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    }
  };

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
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
      const isAdded = res.data?.in_wishlist ?? !inWishlist;
      setInWishlist(isAdded);
      toast.success(isAdded ? `Saved '${product.title}' to wishlist` : 'Removed from wishlist');
    } catch (err) {
      toast.error('Could not update wishlist.');
    } finally {
      setTogglingWishlist(false);
    }
  };

  return (
    <div className="group bg-white rounded-xl border border-[#E5E7EB] hover:border-[#176B45]/40 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_18px_-4px_rgba(15,23,42,0.08)] transition-all duration-200 flex flex-col overflow-hidden">
      {/* Image Container */}
      <div className="relative aspect-4/3 w-full overflow-hidden bg-[#F8FAF9] border-b border-[#F0F2F0]">
        <Link to={`/products/${id}`} className="block w-full h-full">
          <img
            src={image}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80';
            }}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
          />
        </Link>

        {/* Top Left Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none">
          {product.is_organic && (
            <span className="inline-flex items-center gap-1 bg-white/95 text-[#176B45] text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#E5E7EB] shadow-xs">
              <Leaf className="w-3 h-3 text-[#229665]" />
              Organic
            </span>
          )}
          {savingsPercent > 0 && (
            <span className="bg-[#176B45] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-xs">
              Save {savingsPercent}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          disabled={togglingWishlist}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer shadow-xs ${
            inWishlist
              ? 'bg-red-50 border-red-200 text-[#DC2626]'
              : 'bg-white/95 border-[#E5E7EB] text-[#64748B] hover:text-[#DC2626]'
          }`}
          title={inWishlist ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-label="Toggle wishlist"
        >
          <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
        </button>

        {/* Out of stock overlay */}
        {stock <= 0 && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-[#DC2626] text-white text-xs font-semibold px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          {/* Category & Rating */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#176B45] font-semibold bg-[#E9F5EE] px-2 py-0.5 rounded-md text-[11px] truncate">
              {product.category || 'Produce'}
            </span>
            <div className="flex items-center gap-1 text-[#1F2937] font-semibold shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{product.rating || '5.0'}</span>
              <span className="text-[#94A3B8] font-normal">({product.review_count || 12})</span>
            </div>
          </div>

          {/* Product Title */}
          <Link to={`/products/${id}`} className="block">
            <h3 className="font-bold text-[#1F2937] group-hover:text-[#176B45] transition-colors text-[15px] leading-snug line-clamp-1 font-['Plus_Jakarta_Sans']">
              {product.title}
            </h3>
          </Link>

          {/* Farmer & Location */}
          <div className="flex items-center justify-between text-xs text-[#64748B] gap-2">
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-medium text-[#1F2937] truncate">
                {product.farmer_name || 'Verified Farmer'}
              </span>
              <ShieldCheck className="w-3.5 h-3.5 text-[#176B45] shrink-0" title="Verified Producer" />
            </div>
            <div className="flex items-center gap-1 text-[#64748B] shrink-0">
              <MapPin className="w-3 h-3 text-[#94A3B8]" />
              <span className="truncate max-w-[100px]">{product.farmer_location || 'Maharashtra'}</span>
            </div>
          </div>

          {/* Stock & Harvest Date */}
          <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-2 border-t border-[#F0F2F0]">
            <div className="flex items-center gap-1">
              <Package className="w-3 h-3 text-[#94A3B8]" />
              <span>
                Stock:{' '}
                <strong className={stock > 0 ? 'text-[#1F2937]' : 'text-[#DC2626]'}>
                  {stock > 0 ? `${stock} ${product.unit || 'kg'}` : 'Sold out'}
                </strong>
              </span>
            </div>
            {product.harvest_date && (
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#94A3B8]" />
                <span>{product.harvest_date}</span>
              </div>
            )}
          </div>
        </div>

        {/* Pricing & Actions */}
        <div className="pt-3 border-t border-[#F0F2F0] flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-[#176B45] font-['Plus_Jakarta_Sans']">
                ₹{directPrice}
              </span>
              <span className="text-xs text-[#64748B]">/{product.unit || 'kg'}</span>
            </div>
            {marketPrice > directPrice && (
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-[#94A3B8] line-through">₹{marketPrice}</span>
                <span className="text-[#16A34A] font-medium">direct rate</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to={`/products/${id}`}
              className="p-2 rounded-[10px] border border-[#E5E7EB] bg-white hover:bg-[#F8FAF9] text-[#64748B] hover:text-[#1F2937] transition-colors"
              title="View Details"
              aria-label={`View details for ${product.title}`}
            >
              <Eye className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding || stock <= 0}
              className={`px-3 py-2 rounded-[10px] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                justAdded
                  ? 'bg-[#16A34A] text-white'
                  : stock <= 0
                  ? 'bg-[#F4F7F5] text-[#94A3B8] cursor-not-allowed'
                  : 'bg-[#176B45] hover:bg-[#125537] text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
