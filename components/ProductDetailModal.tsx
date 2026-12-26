import { useEffect, useState } from 'react';
import { Check, Heart, ShoppingBag, X } from 'lucide-react';
import { Product, WireOption } from '../types';
import { formatPKR } from '../utils/bundles';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  wished: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product, wire: WireOption) => void;
}

export function ProductDetailModal({
  product,
  wished,
  onClose,
  onToggleWishlist,
  onAddToBag,
}: ProductDetailModalProps) {
  const [wire, setWire] = useState<WireOption>('brass');

  useEffect(() => {
    setWire('brass');
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg lg:max-w-2xl bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden shadow-2xl max-h-[92vh] flex flex-col animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center bg-white">
          <span className="w-10 h-1 rounded-full bg-[#D5DDD9]" />
        </div>

        <div className="overflow-y-auto flex-1 grid lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[340px] bg-[#EDF2F0]">
            <ProductImage
              src={product.image}
              alt={product.name}
              className={`w-full h-full object-cover ${product.imagePosition ?? 'object-center'}`}
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-[#172422] shadow flex items-center justify-center hover:bg-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <p className="text-xs text-[#667875]">
                {product.collection}
                {product.category !== product.collection && (
                  <>
                    <span aria-hidden="true"> · </span>
                    {product.category}
                  </>
                )}
              </p>
              <h2
                id="pdp-title"
                className="font-display text-2xl font-semibold text-[#172422] mt-1 leading-tight"
              >
                {product.name}
              </h2>
              <p className="text-xl font-semibold text-[#0E3A34] mt-2 tabular-nums">
                {formatPKR(product.price)}
              </p>

              {product.description && (
                <p className="mt-3 text-sm text-[#4A5C59] leading-relaxed">
                  {product.description}
                </p>
              )}

              {product.bundleGroup && (
                <p className="mt-3 text-xs text-[#7E5F26] bg-[#FBF6EC] rounded-xl px-3 py-2 leading-relaxed">
                  {product.bundleGroup === 'trio-500'
                    ? 'Bundle eligible: pick any 3 Rs. 200 earrings for Rs. 500 total (save Rs. 100 automatically in your bag).'
                    : 'Bundle eligible: pick any 3 Rs. 300 wire-wrapped earrings for Rs. 800 total (save Rs. 100 automatically in your bag).'}
                </p>
              )}

              {/* Wire Selection */}
              <div className="mt-5">
                <p className="text-xs font-semibold text-[#2A3937] mb-2">
                  Wire preference
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWire('brass')}
                    className={`rounded-xl px-3 py-2.5 text-left border transition cursor-pointer ${
                      wire === 'brass'
                        ? 'border-[#0E3A34] bg-[#EEF3F1]'
                        : 'border-[#E0E7E4] bg-white hover:border-[#B6C5BF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-[#172422]">
                        Brass wire
                      </span>
                      {wire === 'brass' && (
                        <Check className="w-3.5 h-3.5 text-[#0E3A34]" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#5A6D6A] mt-0.5">
                      Golden tone · Included
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWire('copper')}
                    className={`rounded-xl px-3 py-2.5 text-left border transition cursor-pointer ${
                      wire === 'copper'
                        ? 'border-[#0E3A34] bg-[#EEF3F1]'
                        : 'border-[#E0E7E4] bg-white hover:border-[#B6C5BF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-[#172422]">
                        Copper wire
                      </span>
                      {wire === 'copper' && (
                        <Check className="w-3.5 h-3.5 text-[#0E3A34]" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#5A6D6A] mt-0.5">
                      Extra shine · On inquiry
                    </p>
                  </button>
                </div>
                {wire === 'copper' && (
                  <p className="mt-2 text-[11px] text-[#5A6D6A]">
                    Additional charges may apply for copper wire; we confirm the final amount on your WhatsApp/email receipt.
                  </p>
                )}
              </div>
            </div>

            {/* Action row */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={wished ? 'Remove from saved' : 'Save design'}
                className="w-12 h-12 rounded-2xl border border-[#DCE4E1] flex items-center justify-center text-[#172422] hover:bg-[#F3F6F5] transition shrink-0 cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    wished ? 'fill-[#C84B4B] text-[#C84B4B]' : 'stroke-[1.8]'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddToBag(product, wire);
                  onClose();
                }}
                className="flex-1 h-12 rounded-2xl bg-[#0E3A34] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#164C44] active:scale-[0.98] transition shadow-md cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag · {formatPKR(product.price)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
