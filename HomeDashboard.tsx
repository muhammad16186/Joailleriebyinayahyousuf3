import {
  ChevronRight,
  Circle,
  CircleDot,
  Gem,
  Gift,
  Heart,
  PackageCheck,
  Palette,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { BRAND_INFO, PRODUCTS } from '../data/catalog';
import { Product, ProductCategory } from '../types';
import { formatPKR } from '../utils/bundles';
import { ProductImage } from './ProductImage';

interface HomeDashboardProps {
  wishlistIds: string[];
  onOpenCollection: (category: ProductCategory) => void;
  onOpenOffers: () => void;
  onOpenBag: () => void;
  onOpenCustom: () => void;
  onOpenArtisan: () => void;
  onOpenTrack: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export function HomeDashboard({
  wishlistIds,
  onOpenCollection,
  onOpenOffers,
  onOpenBag,
  onOpenCustom,
  onOpenArtisan,
  onOpenTrack,
  onSelectProduct,
  onToggleWishlist,
}: HomeDashboardProps) {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 4);
  const kundanProducts = PRODUCTS.filter((p) => p.collection === 'Kundan Jewellery');

  const tiles = [
    {
      id: 'collection',
      label: 'Collection',
      icon: Gem,
      onClick: () => onOpenCollection('All'),
    },
    {
      id: 'kundan',
      label: 'Kundan',
      icon: Sparkles,
      onClick: () => onOpenCollection('Kundan Jewellery'),
    },
    {
      id: 'earrings',
      label: 'Earrings',
      icon: CircleDot,
      onClick: () => onOpenCollection('Drops'),
    },
    {
      id: 'rings',
      label: 'Rings',
      icon: Circle,
      onClick: () => onOpenCollection('Rings'),
    },
    {
      id: 'bundles',
      label: 'Bundles',
      icon: Gift,
      onClick: onOpenOffers,
    },
    {
      id: 'custom',
      label: 'Custom',
      icon: Palette,
      onClick: onOpenCustom,
    },
    {
      id: 'order',
      label: 'Order',
      icon: ShoppingBag,
      onClick: onOpenBag,
    },
    {
      id: 'artisan',
      label: 'Artisan',
      icon: Heart,
      onClick: onOpenArtisan,
    },
    {
      id: 'track',
      label: 'Track',
      icon: PackageCheck,
      onClick: onOpenTrack,
    },
  ];

  return (
    <div className="space-y-8 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-start">
      {/* Primary 3x3 Elevated Icon Tile Grid — Faithful centerpiece from reference image */}
      <section aria-label="Quick navigation" className="lg:col-span-5">
        <div className="grid grid-cols-3 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-7 pt-2">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onClick}
                className="group flex flex-col items-center focus-visible:outline-none cursor-pointer"
              >
                <span className="w-full aspect-square max-w-[108px] rounded-[20px] bg-white tile-shadow flex items-center justify-center transition-all duration-200 ease-out group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_28px_rgba(14,58,52,0.14)] group-active:scale-[0.96] group-focus-visible:ring-2 group-focus-visible:ring-[#0E3A34]">
                  <Icon className="w-9 h-9 sm:w-10 sm:h-10 text-[#526562] stroke-[1.6] transition-colors group-hover:text-[#0E3A34]" />
                </span>
                <span className="mt-2.5 text-[13px] font-medium text-[#2A3937] text-center leading-tight group-hover:text-[#0E3A34] transition-colors">
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quiet shipping notice below the grid */}
        <div className="mt-8 rounded-2xl bg-[#EEF3F1] px-4 py-3.5 flex items-center justify-between gap-3">
          <p className="text-xs sm:text-[13px] text-[#263C38] leading-snug">
            Enjoy free shipping on all orders above{' '}
            <span className="font-semibold text-[#0E3A34] tabular-nums">
              {formatPKR(BRAND_INFO.freeShippingThreshold)}
            </span>
          </p>
          <button
            type="button"
            onClick={() => onOpenCollection('All')}
            className="text-xs font-semibold text-[#0E3A34] inline-flex items-center gap-0.5 whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Shop Now
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Featured Creations Preview (below fold on mobile, beside 3x3 grid on desktop) */}
      <section aria-label="Featured creations" className="lg:col-span-7 pt-1">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#172422]">
              Featured Creations
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6D6A] mt-0.5">
              Hand-wrapped brass &amp; gemstone favourites
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCollection('All')}
            className="text-xs sm:text-sm font-semibold text-[#0E3A34] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-0.5 cursor-pointer"
          >
            View all {PRODUCTS.length}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
          {featured.map((product) => {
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
                    className="w-full h-full block cursor-pointer focus-visible:outline-none"
                    aria-label={`View ${product.name}`}
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className={`w-full h-full object-cover ${product.imagePosition ?? 'object-center'} transition-transform duration-300 group-hover:scale-[1.03]`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product.id)}
                    aria-label={
                      wished ? `Remove ${product.name} from saved` : `Save ${product.name}`
                    }
                    className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wished
                          ? 'fill-[#C84B4B] text-[#C84B4B]'
                          : 'text-[#394B48] stroke-[1.8]'
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="p-3 sm:p-4 text-left flex-1 flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <p className="text-[11px] text-[#667875]">{product.category}</p>
                    <h3 className="text-[13.5px] sm:text-[15px] font-semibold text-[#172422] leading-snug mt-0.5 line-clamp-2">
                      {product.name}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#0E3A34] tabular-nums">
                    {formatPKR(product.price)}
                  </p>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Separate Kundan Jewellery Section */}
      {kundanProducts.length > 0 && (
        <section aria-label="Kundan Jewellery" className="lg:col-span-12 pt-1 lg:pt-2">
          <div className="flex items-end justify-between gap-4 mb-4">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#172422]">
              Kundan Jewellery
            </h2>
            <button
              type="button"
              onClick={() => onOpenCollection('Kundan Jewellery')}
              className="text-xs sm:text-sm font-semibold text-[#0E3A34] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-0.5 cursor-pointer"
            >
              View all {kundanProducts.length}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {kundanProducts.map((product) => {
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
                      className="w-full h-full block cursor-pointer focus-visible:outline-none"
                      aria-label={`View ${product.name}`}
                    >
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className={`w-full h-full object-cover ${product.imagePosition ?? 'object-center'} transition-transform duration-300 group-hover:scale-[1.03]`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={
                        wished ? `Remove ${product.name} from saved` : `Save ${product.name}`
                      }
                      className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          wished
                            ? 'fill-[#C84B4B] text-[#C84B4B]'
                            : 'text-[#394B48] stroke-[1.8]'
                        }`}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="p-3 sm:p-4 text-left flex-1 flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <p className="text-[11px] text-[#667875]">{product.category}</p>
                      <h3 className="text-[13.5px] sm:text-[15px] font-semibold text-[#172422] leading-snug mt-0.5 line-clamp-2">
                        {product.name}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#0E3A34] tabular-nums">
                      {formatPKR(product.price)}
                    </p>
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
