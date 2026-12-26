import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  MessageCircle,
  Printer,
} from 'lucide-react';
import { assetUrl } from '../assetUrl';
import { BRAND_INFO, PRODUCTS } from '../data/catalog';
import type { PlacedOrder } from '../types';
import { buildWhatsAppOrderUrl, formatPKR } from '../utils/bundles';
import { downloadReceiptPng } from '../utils/receiptDownload';
import { ProductImage } from './ProductImage';

interface ReceiptCardProps {
  order: PlacedOrder;
  onContinueShopping?: () => void;
  continueLabel?: string;
}

export function ReceiptCard({
  order,
  onContinueShopping,
  continueLabel = 'Continue Shopping',
}: ReceiptCardProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
  const waUrl = buildWhatsAppOrderUrl(order);
  const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const billingStr = order.billingAddress || order.address;
  const shippingStr = order.shippingAddress || order.address;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadReceiptPng(order);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2600);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Printable Official Receipt Sheet */}
      <article className="receipt-printable rounded-3xl bg-white tile-shadow overflow-hidden">
        {/* Deep Emerald Receipt Header */}
        <div className="bg-[#0E3A34] text-white px-5 sm:px-7 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={assetUrl(BRAND_INFO.logoImage)}
              alt="Joaillerie emblem"
              className="w-12 h-12 object-contain mix-blend-lighten shrink-0"
            />
            <div>
              <p className="font-display text-2xl font-semibold leading-none text-white">
                Joaillerie
              </p>
              <p className="font-display text-sm text-[#E8CFA0] mt-1">
                by Inayah Yousuf
              </p>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] font-medium tracking-wider text-white/75 uppercase">
              Order Receipt
            </p>
            <p className="text-lg sm:text-xl font-bold text-[#E8CFA0] tracking-tight mt-0.5">
              Order Confirmed
            </p>
            <p className="text-xs text-white/80 mt-0.5">
              {order.createdAt}
              {order.placedAtTime ? ` · ${order.placedAtTime}` : ''}
            </p>
          </div>
        </div>

        <div className="bg-[#EEF3F1] px-5 sm:px-7 py-3 text-center">
          <p className="text-xs font-medium text-[#0E3A34]">
            Your unique order ID will be emailed to you, from which you can track your order.
          </p>
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {/* Customer / Contact / Payment Row */}
          <div className="grid sm:grid-cols-3 gap-4 pb-5 border-b border-[#EEF2F0]">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#667875]">Customer</p>
              <p className="text-sm font-semibold text-[#172422] mt-0.5 truncate">
                {order.customerName}
              </p>
              <p className="text-xs text-[#4F615E] mt-0.5 truncate">{order.email}</p>
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#667875]">Contact</p>
              <p className="text-sm font-semibold text-[#172422] mt-0.5 tabular-nums">
                {order.phone}
              </p>
              <p className="text-xs text-[#4F615E] mt-0.5">{order.city}</p>
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#667875]">Payment</p>
              <p className="text-sm font-semibold text-[#172422] mt-0.5">
                {order.paymentMethod === 'cod'
                  ? 'Cash on Delivery'
                  : 'Online Transfer'}
              </p>
              <p className="text-xs text-[#4F615E] mt-0.5">
                {order.paymentMethod === 'cod'
                  ? 'Pay to rider on arrival'
                  : 'Email within 1 day'}
              </p>
            </div>
          </div>

          {/* Billing & Shipping Addresses */}
          <div className="grid sm:grid-cols-2 gap-4 pb-5 border-b border-[#EEF2F0]">
            <div>
              <p className="text-[11px] font-semibold text-[#667875]">
                Billing Address
              </p>
              <p className="text-xs sm:text-[13px] text-[#2A3937] mt-1 leading-relaxed">
                {billingStr}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#667875]">
                {order.shippingSameAsBilling === false
                  ? 'Shipping Address'
                  : 'Shipping Address (same as billing)'}
              </p>
              <p className="text-xs sm:text-[13px] text-[#2A3937] mt-1 leading-relaxed">
                {shippingStr}
              </p>
            </div>
          </div>

          {/* Itemized Products with Photos */}
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#667875] mb-3">
              <span>Ordered Items ({totalQty})</span>
              <span>Line Total</span>
            </div>

            <div className="divide-y divide-[#EEF2F0]">
              {order.items.map((item) => {
                const catalogMatch = productMap.get(item.productId);
                const imgSrc = item.image || catalogMatch?.image || '';
                const category = item.category || catalogMatch?.category || '';
                return (
                  <div
                    key={`${item.productId}-${item.wire}`}
                    className="py-3.5 first:pt-0 flex items-center gap-3.5"
                  >
                    <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden bg-[#EDF2F0] shrink-0">
                      <ProductImage
                        src={imgSrc}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-[#172422] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-[11.5px] text-[#667875] mt-0.5">
                        {category ? `${category} · ` : ''}
                        {item.wire === 'copper'
                          ? 'Copper wire (inquiry)'
                          : 'Brass golden wire'}
                      </p>
                      <p className="text-xs font-medium text-[#0E3A34] mt-1 tabular-nums">
                        {formatPKR(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-[#0E3A34] tabular-nums shrink-0">
                      {formatPKR(item.price * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Price Summary */}
          <div className="border-t border-[#E6ECE9] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#4A5C59]">
              <span>Subtotal ({totalQty} items)</span>
              <span className="tabular-nums">{formatPKR(order.subtotal)}</span>
            </div>
            {order.bundleDiscount > 0 && (
              <div className="flex justify-between text-[#146C43] font-medium">
                <span>
                  Bundle discount
                  {(order.trio500Sets ?? 0) > 0
                    ? ` (${order.trio500Sets}× Trio 500)`
                    : ''}
                  {(order.trio800Sets ?? 0) > 0
                    ? ` (${order.trio800Sets}× Trio 800)`
                    : ''}
                </span>
                <span className="tabular-nums">
                  -{formatPKR(order.bundleDiscount)}
                </span>
              </div>
            )}
            {order.promoCode && (order.promoDiscount ?? 0) > 0 && (
              <>
                <div className="flex justify-between text-[#146C43] font-medium">
                  <span>
                    Promo discount ({order.promoCode} · {order.promoPercent}% off)
                  </span>
                  <span className="tabular-nums">
                    -{formatPKR(order.promoDiscount ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between text-[#2A3937] font-medium">
                  <span>Price after discount</span>
                  <span className="tabular-nums">
                    {formatPKR(
                      order.afterPromoSubtotal ??
                        order.subtotal -
                          order.bundleDiscount -
                          (order.promoDiscount ?? 0)
                    )}
                  </span>
                </div>
              </>
            )}
            <div className="flex justify-between text-[#4A5C59]">
              <span>Delivery (standard)</span>
              <span className="tabular-nums">
                {order.deliveryFee === 0 ? 'FREE' : formatPKR(order.deliveryFee)}
              </span>
            </div>
            <div className="border-t border-[#DCE4E1] pt-3 flex justify-between font-bold text-[#0E3A34] text-base sm:text-lg">
              <span>Total Payable</span>
              <span className="tabular-nums">{formatPKR(order.total)}</span>
            </div>
          </div>

          {order.note?.trim() && (
            <div className="rounded-2xl bg-[#F6F8F7] px-4 py-3">
              <p className="text-[11px] font-semibold text-[#667875]">
                Special Instructions
              </p>
              <p className="text-xs text-[#2A3937] mt-1 leading-relaxed">
                {order.note}
              </p>
            </div>
          )}

          {/* Footer policy note */}
          <div className="rounded-2xl bg-[#EEF3F1] px-4 py-3 text-center space-y-1">
            <p className="text-xs font-medium text-[#0E3A34]">
              Dispatched within 5 working days · Receipt emailed &amp; WhatsApped within 24 hours
            </p>
            <p className="text-[11px] text-[#4F615E]">
              {BRAND_INFO.email} · WhatsApp +92 333 2470203
            </p>
          </div>
        </div>
      </article>

      {/* Receipt Actions (hidden when printing) */}
      <div className="no-print space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="h-12 rounded-2xl bg-[#0E3A34] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#164C44] active:scale-[0.98] disabled:opacity-70 transition shadow-sm cursor-pointer"
          >
            {downloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing...</span>
              </>
            ) : downloaded ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Receipt</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="h-12 rounded-2xl bg-white text-[#0E3A34] tile-shadow text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#EEF3F1] active:scale-[0.98] transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="h-11 rounded-2xl bg-[#EEF3F1] text-[#0E3A34] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#E1EAE7] transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Send Order Copy on WhatsApp</span>
        </a>

        {onContinueShopping && (
          <button
            type="button"
            onClick={onContinueShopping}
            className="w-full h-11 rounded-2xl text-[#4A5C59] text-xs sm:text-sm font-semibold hover:text-[#0E3A34] transition cursor-pointer"
          >
            {continueLabel}
          </button>
        )}
      </div>
    </div>
  );
}
