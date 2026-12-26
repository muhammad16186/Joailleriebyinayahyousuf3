import { useMemo, useState } from 'react';
import { Heart, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { Product, ProductCategory } from '../types';
import { formatPKR } from '../utils/bundles';
import { ProductImage } from './ProductImage';

interface ExploreViewProps {
  selectedCategory: ProductCategory;
  onChangeCategory: (category: ProductCategory) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORIES: Array<ProductCategory | 'Saved'> = [
  'All',
  'Kundan Jewellery',
  'Drops',
  'Studs',
  'Hoops',
  'Chandeliers',
  'Rings',
  'Saved',
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

export function ExploreView({
  selectedCategory,
  onChangeCategory,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}: ExploreViewProps) {
  const [query, setQuery] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const activeFilter: ProductCategory | 'Saved' = showSavedOnly
    ? 'Saved'
    : selectedCategory;

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (showSavedOnly) {
        if (!wishlistIds.includes(p.id)) return false;
      } else if (selectedCategory === 'Rs. 200 Edit') {
        if (p.price !== 200 || p.collection === 'Kundan Jewellery') return false;
      } else if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [query, selectedCategory, showSavedOnly, sortBy, wishlistIds]);

  const handleSelectFilter = (filter: ProductCategory | 'Saved') => {
    if (filter === 'Saved') {
      setShowSavedOnly(true);
    } else {
      setShowSavedOnly(false);
      onChangeCategory(filter);
    }
  };

  const renderProductCard = (product: Product) => {
    const wished = wishlistIds.includes(product.id);
    return (
      <article
        key={product.id}
        className="group rounded-2xl bg-white tile-shadow overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
      >
        <div className="relative aspect-[4/3] w-full bg-[#EDF2F0] overflow-hidden">
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="w-full h-full block cursor-pointer"
            aria-label={`Inspect ${product.name}`}
          >
            <ProductImage
              src={product.image}
              alt={product.name}
              className={`w-full h-full object-cover ${product.imagePosition ?? 'object-center'} transition-transform duration-300 group-hover:scale-[1.04]`}
            />
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={
              wished ? `Remove ${product.name} from saved` : `Save ${product.name}`
            }
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${
                wished
                  ? 'fill-[#C84B4B] text-[#C84B4B]'
                  : 'text-[#3B4E4B] stroke-[1.8]'
              }`}
            />
          </button>
        </div>

        <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="text-left cursor-pointer"
          >
            <p className="text-[11px] text-[#667875] flex items-center gap-1.5">
              <span>{product.category}</span>
              {product.bundleGroup && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8B6A2E] font-medium">
                    {product.bundleGroup === 'trio-500' ? 'Trio Rs. 500' : 'Trio Rs. 800'}
                  </span>
                </>
              )}
            </p>
            <h3 className="text-[13.5px] font-semibold text-[#172422] leading-snug mt-0.5 line-clamp-2">
              {product.name}
            </h3>
          </button>

          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#0E3A34] tabular-nums">
              {formatPKR(product.price)}
            </span>
            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              aria-label={`Add ${product.name} to bag`}
              className="min-h-[34px] min-w-[34px] px-2.5 rounded-full bg-[#EEF3F1] text-[#0E3A34] hover:bg-[#0E3A34] hover:text-white active:scale-95 transition flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  const splitKundanSection = activeFilter === 'All' && !query.trim();
  const mainGridProducts = splitKundanSection
    ? filteredProducts.filter((p) => p.collection !== 'Kundan Jewellery')
    : filteredProducts;
  const kundanSectionProducts = splitKundanSection
    ? filteredProducts.filter((p) => p.collection === 'Kundan Jewellery')
    : [];

  return (
    <div className="space-y-5">
      {/* Search + Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5A6D6A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search earrings, pearls, rings..."
            className="w-full h-11 rounded-2xl bg-white pl-10 pr-10 text-sm text-[#172422] placeholder:text-[#788885] tile-shadow focus:outline-none focus:ring-2 focus:ring-[#0E3A34]/30"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#5A6D6A] hover:bg-[#EDF2F0] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <label className="relative flex items-center shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-[#5A6D6A] absolute left-3.5 pointer-events-none" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-11 rounded-2xl bg-white pl-9 pr-8 text-sm font-medium text-[#172422] tile-shadow focus:outline-none focus:ring-2 focus:ring-[#0E3A34]/30 cursor-pointer w-full sm:w-auto"
          >
            <option value="featured">Curated order</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      </div>

      {/* Category Filter Buttons */}
      <div
        role="tablist"
        aria-label="Filter by category"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap"
      >
        {CATEGORIES.map((cat) => {
          const active = activeFilter === cat;
          const label =
            cat === 'Saved' && wishlistIds.length > 0
              ? `Saved (${wishlistIds.length})`
              : cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectFilter(cat)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3A34] ${
                active
                  ? 'bg-[#0E3A34] text-white shadow-sm'
                  : 'bg-white text-[#415350] hover:bg-[#EDF2F0] tile-shadow'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Count Line (clean unboxed metadata) */}
      <div className="flex items-center justify-between text-xs text-[#5A6D6A]">
        <p className="tabular-nums">
          {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'design' : 'designs'}
          {activeFilter !== 'All' && ` · ${activeFilter}`}
        </p>
        {(selectedCategory !== 'All' || showSavedOnly || query) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setShowSavedOnly(false);
              onChangeCategory('All');
            }}
            className="font-semibold text-[#0E3A34] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl bg-white tile-shadow p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#172422]">
            {showSavedOnly ? 'No saved pieces yet' : 'No matching pieces found'}
          </p>
          <p className="mt-1.5 text-sm text-[#5A6D6A] max-w-sm mx-auto">
            {showSavedOnly
              ? 'Tap the heart on any design to keep it here for later.'
              : 'Try another keyword or reset filters to browse the full collection.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setShowSavedOnly(false);
              onChangeCategory('All');
            }}
            className="mt-5 px-5 py-2.5 rounded-full bg-[#0E3A34] text-white text-sm font-medium hover:bg-[#164C44] transition cursor-pointer"
          >
            Browse all {PRODUCTS.length} pieces
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {mainGridProducts.map(renderProductCard)}
          </div>

          {splitKundanSection && kundanSectionProducts.length > 0 && (
            <section aria-label="Kundan Jewellery" className="pt-2 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#172422]">
                Kundan Jewellery
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {kundanSectionProducts.map(renderProductCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
