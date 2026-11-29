import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowUpDown,
  Leaf,
  Scale,
  RefreshCw,
  SlidersHorizontal,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { productsAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import {
  Breadcrumb,
  Button,
  Badge,
  EmptyState,
  ProductCardSkeleton,
} from '../components/ui';

const ITEMS_PER_PAGE = 9;

export default function MarketplacePage({ onOpenCalculator }) {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialOrganic = searchParams.get('organic') === 'true';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter states
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [organicOnly, setOrganicOnly] = useState(initialOrganic);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const locations = ['All', 'Maharashtra', 'Tamil Nadu', 'Punjab', 'Karnataka'];

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await productsAPI.getCategories();
        setCategories(res.data || []);
      } catch (err) {
        console.error(err);
      }
    }
    fetchCategories();
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = {
          search: search || undefined,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          location: selectedLocation !== 'All' ? selectedLocation : undefined,
          min_price: minPrice !== '' ? minPrice : undefined,
          max_price: maxPrice !== '' ? maxPrice : undefined,
          organic: organicOnly ? 'true' : undefined,
          sort: sortBy,
        };
        const res = await productsAPI.getAll(params);
        setProducts(res.data || []);
        setCurrentPage(1);
      } catch (err) {
        console.error('Failed to load marketplace products', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(fetchProducts, 200);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, selectedLocation, minPrice, maxPrice, organicOnly, sortBy]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (inStockOnly && Number(p.available_stock || 0) <= 0) return false;
      if (verifiedOnly && p.farmer_verified === false) return false;
      return true;
    });
  }, [products, inStockOnly, verifiedOnly]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const activeFilterCount = [
    selectedCategory !== 'All',
    selectedLocation !== 'All',
    minPrice !== '' || maxPrice !== '',
    organicOnly,
    verifiedOnly,
    inStockOnly,
    !!search,
  ].filter(Boolean).length;

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedLocation('All');
    setMinPrice('');
    setMaxPrice('');
    setOrganicOnly(false);
    setVerifiedOnly(false);
    setInStockOnly(false);
    setSortBy('newest');
    setCurrentPage(1);
  };

  const filterSidebarNode = (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#F0F2F0]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#176B45]" />
          <span className="font-bold text-sm text-[#1F2937] font-['Plus_Jakarta_Sans']">
            Filters
          </span>
          {activeFilterCount > 0 && (
            <Badge variant="brand">{activeFilterCount} active</Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {/* Category Radio List */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Category
        </div>
        <div className="space-y-1">
          <label
            className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
              selectedCategory === 'All'
                ? 'bg-[#E9F5EE] text-[#176B45] font-semibold'
                : 'text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#1F2937]'
            }`}
          >
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name="category"
                checked={selectedCategory === 'All'}
                onChange={() => setSelectedCategory('All')}
                className="accent-[#176B45] cursor-pointer"
              />
              All Categories
            </span>
          </label>
          {categories.map((c) => {
            const active = selectedCategory === c.name;
            return (
              <label
                key={c.name}
                className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#E9F5EE] text-[#176B45] font-semibold'
                    : 'text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#1F2937]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <input
                    type="radio"
                    name="category"
                    checked={active}
                    onChange={() => setSelectedCategory(c.name)}
                    className="accent-[#176B45] cursor-pointer"
                  />
                  <span className="truncate">{c.name}</span>
                </span>
                {c.product_count !== undefined && (
                  <span className="text-[11px] text-[#94A3B8] shrink-0">{c.product_count}</span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#F0F2F0]" />

      {/* Price Range */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Price Range (₹)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[#64748B] mb-1">Min (₹)</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs text-[#1F2937] focus:outline-none focus:border-[#176B45]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#64748B] mb-1">Max (₹)</label>
            <input
              type="number"
              min="0"
              placeholder="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs text-[#1F2937] focus:outline-none focus:border-[#176B45]"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-[#F0F2F0]" />

      {/* Farm Location */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Farm Region
        </label>
        <div className="relative">
          <MapPin className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-[10px] border border-[#E5E7EB] bg-white text-xs text-[#1F2937] focus:outline-none focus:border-[#176B45] cursor-pointer"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === 'All' ? 'All Farm Locations' : loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="border-t border-[#F0F2F0]" />

      {/* Quality & Availability Toggles */}
      <div className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Quality &amp; Availability
        </div>

        <label className="flex items-center justify-between cursor-pointer text-xs text-[#1F2937]">
          <span className="flex items-center gap-2">
            <Leaf className="w-3.5 h-3.5 text-[#176B45]" />
            <span>Certified Organic</span>
          </span>
          <input
            type="checkbox"
            checked={organicOnly}
            onChange={(e) => setOrganicOnly(e.target.checked)}
            className="w-4 h-4 accent-[#176B45] rounded cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer text-xs text-[#1F2937]">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#176B45]" />
            <span>Verified Farmers</span>
          </span>
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="w-4 h-4 accent-[#176B45] rounded cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer text-xs text-[#1F2937]">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#176B45] rounded cursor-pointer"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="bg-white min-h-screen">
      {/* Light Sage Header */}
      <section className="bg-[#F8FAF9] border-b border-[#E5E7EB] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Breadcrumb items={[{ label: 'Marketplace' }]} />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Direct Farmer Marketplace
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Browse fresh produce directly from verified growers with transparent pricing and zero broker markups.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search Bar */}
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search crops, categories, or farms..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full sm:w-68 pl-10 pr-3.5 py-2 rounded-[10px] border border-[#E5E7EB] bg-white text-xs sm:text-sm text-[#1F2937] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/15"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="relative">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="pl-8 pr-7 py-2 rounded-[10px] border border-[#E5E7EB] bg-white text-xs sm:text-sm font-medium text-[#1F2937] focus:outline-none focus:border-[#176B45] cursor-pointer"
                >
                  <option value="newest">Newest Harvest</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={onOpenCalculator}
                className="hidden sm:inline-flex"
              >
                <Scale className="w-3.5 h-3.5 text-[#176B45]" />
                <span>Margin Calc</span>
              </Button>
            </div>
          </div>

          {/* Horizontal Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                selectedCategory === 'All'
                  ? 'bg-[#176B45] text-white border-[#176B45]'
                  : 'bg-white text-[#64748B] border-[#E5E7EB] hover:text-[#1F2937]'
              }`}
            >
              All Produce
            </button>
            {categories.map((c) => (
              <button
                type="button"
                key={c.name}
                onClick={() => setSelectedCategory(c.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                  selectedCategory === c.name
                    ? 'bg-[#176B45] text-white border-[#176B45]'
                    : 'bg-white text-[#64748B] border-[#E5E7EB] hover:text-[#1F2937]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile Filter Trigger */}
        <div className="lg:hidden flex items-center justify-between mb-4 pb-3 border-b border-[#F0F2F0]">
          <span className="text-xs font-medium text-[#64748B]">
            Showing <strong className="text-[#1F2937]">{filteredProducts.length}</strong> harvests
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#176B45]" />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </Button>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-[#1F2937]/40 backdrop-blur-[1px]"
            />
            <div className="relative w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto z-10 border-r border-[#E5E7EB]">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#F0F2F0]">
                <span className="font-bold text-sm text-[#1F2937]">Filter Produce</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F8FAF9]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {filterSidebarNode}
              <div className="mt-6">
                <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                  Apply Filters ({filteredProducts.length})
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-xl border border-[#E5E7EB] p-5 sticky top-24">
            {filterSidebarNode}
          </aside>

          {/* Right Product Grid */}
          <div className="lg:col-span-9 space-y-5">
            {/* Results Summary & Active Chips */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8FAF9] px-4 py-3 rounded-xl border border-[#E5E7EB]">
              <div className="text-xs text-[#64748B]">
                Showing <strong className="text-[#1F2937]">{filteredProducts.length}</strong> direct agricultural listings
              </div>

              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedCategory !== 'All' && (
                    <Badge variant="brand">{selectedCategory}</Badge>
                  )}
                  {selectedLocation !== 'All' && (
                    <Badge variant="neutral">{selectedLocation}</Badge>
                  )}
                  {organicOnly && <Badge variant="success">Organic</Badge>}
                  {(minPrice || maxPrice) && (
                    <Badge variant="neutral">
                      ₹{minPrice || 0} – ₹{maxPrice || '∞'}
                    </Badge>
                  )}
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline ml-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Clear all
                  </button>
                </div>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : paginatedProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id || product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pt-4 flex items-center justify-between border-t border-[#F0F2F0]">
                    <span className="text-xs text-[#64748B]">
                      Page <strong className="text-[#1F2937]">{currentPage}</strong> of {totalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1F2937] hover:bg-[#F8FAF9] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" /> Prev
                      </button>
                      {[...Array(totalPages)].map((_, idx) => {
                        const pageNum = idx + 1;
                        return (
                          <button
                            type="button"
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-8 h-8 rounded-lg text-xs font-semibold cursor-pointer ${
                              currentPage === pageNum
                                ? 'bg-[#176B45] text-white'
                                : 'bg-white border border-[#E5E7EB] text-[#64748B] hover:bg-[#F8FAF9]'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1F2937] hover:bg-[#F8FAF9] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                      >
                        Next <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                title="No matching harvests found"
                description="Try adjusting your search keyword, category, price range, or location filter to discover more regional listings."
                action={
                  <Button size="sm" onClick={handleResetFilters}>
                    Clear All Filters
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
