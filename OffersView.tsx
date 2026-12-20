import { ArrowRight, ExternalLink, Gift, Package, Truck } from 'lucide-react';
import { BRAND_INFO, OFFERS, PRODUCTS } from '../data/catalog';
import { ProductCategory } from '../types';
import { formatPKR } from '../utils/bundles';
import { ProductImage } from './ProductImage';

interface OffersViewProps {
  onBuildBundle: (category: ProductCategory) => void;
  onOpenCustom: () => void;
}

export function OffersView({ onBuildBundle, onOpenCustom }: OffersViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-5">
        {OFFERS.map((offer) => {
          const samples = PRODUCTS.filter(
            (p) =>
              (offer.id === 'trio-500' && p.bundleGroup === 'trio-500') ||
              (offer.id === 'trio-800' && p.bundleGroup === 'trio-800')
          ).slice(0, 3);

          return (
            <article
              key={offer.id}
              className="rounded-3xl bg-white tile-shadow overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* 3-piece visual trio strip */}
                <div className="grid grid-cols-3 gap-0.5 bg-[#EDF2F0]">
                  {samples.map((sample) => (
                    <div key={sample.id} className="aspect-square overflow-hidden">
                      <ProductImage
                        src={sample.image}
                        alt={sample.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                <div className="p-5 sm:p-6">
                  <p className="text-xs text-[#8B6A2E] font-semibold">
                    {offer.subtitle}
                    <span aria-hidden="true"> · </span>
                    {offer.savingsText}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#172422] mt-1">
                    {offer.title}
                  </h2>
                  <p className="text-sm text-[#4F615E] mt-2 leading-relaxed">
                    {offer.description}
                  </p>
                  <p className="mt-3 text-base font-semibold text-[#0E3A34] tabular-nums">
                    {formatPKR(offer.bundlePrice)} for {offer.bundleSize} pairs
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 sm:px-6 sm:pb-6 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => onBuildBundle(offer.filterCategory)}
                  className="flex-1 h-11 rounded-2xl bg-[#0E3A34] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#164C44] active:scale-[0.98] transition cursor-pointer"
                >
                  <span>Build Bundle in App</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={offer.formUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-4 rounded-2xl bg-[#EEF3F1] text-[#0E3A34] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#E1EAE7] transition whitespace-nowrap"
                >
                  <span>Order Form</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Atelier Announcements / Notifications list */}
      <section className="rounded-3xl bg-white tile-shadow divide-y divide-[#EEF2F0]">
        <div className="p-5 flex items-start gap-3.5">
          <span className="w-10 h-10 rounded-xl bg-[#EEF3F1] text-[#0E3A34] flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5 stroke-[1.7]" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#172422]">
              Free shipping above {formatPKR(BRAND_INFO.freeShippingThreshold)}
            </h3>
            <p className="text-xs text-[#5A6D6A] mt-0.5 leading-relaxed">
              Automatically applied when your bag reaches Rs. 2,500 after bundle discounts. Standard delivery is Rs. 300.
            </p>
          </div>
        </div>

        <div className="p-5 flex items-start gap-3.5">
          <span className="w-10 h-10 rounded-xl bg-[#EEF3F1] text-[#0E3A34] flex items-center justify-center shrink-0">
            <Gift className="w-5 h-5 stroke-[1.7]" />
          </span>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-[#172422]">
              Custom wire &amp; gemstone requests open
            </h3>
            <p className="text-xs text-[#5A6D6A] mt-0.5 leading-relaxed">
              Personalize any best-selling silhouette with your preferred gemstone bead or upgrade from brass to copper wire.
            </p>
            <button
              type="button"
              onClick={onOpenCustom}
              className="mt-2 text-xs font-semibold text-[#0E3A34] hover:underline cursor-pointer"
            >
              Start a custom request
            </button>
          </div>
        </div>

        <div className="p-5 flex items-start gap-3.5">
          <span className="w-10 h-10 rounded-xl bg-[#EEF3F1] text-[#0E3A34] flex items-center justify-center shrink-0">
            <Package className="w-5 h-5 stroke-[1.7]" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#172422]">
              Handcrafted dispatch schedule
            </h3>
            <p className="text-xs text-[#5A6D6A] mt-0.5 leading-relaxed">
              Orders are carefully packed and dispatched within 5 working days. You will receive a receipt via email and WhatsApp within 24 hours.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
