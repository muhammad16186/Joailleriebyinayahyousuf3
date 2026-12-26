import { useEffect, useState } from 'react';
import { Download, ExternalLink, MessageCircle, PackageCheck, X } from 'lucide-react';
import { BRAND_INFO } from '../data/catalog';
import { PlacedOrder } from '../types';
import { formatPKR } from '../utils/bundles';
import { downloadReceiptPng } from '../utils/receiptDownload';

interface TrackOrderModalProps {
  open: boolean;
  lastOrder: PlacedOrder | null;
  onClose: () => void;
}

export function TrackOrderModal({
  open,
  lastOrder,
  onClose,
}: TrackOrderModalProps) {
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#EEF3F1] text-[#0E3A34] flex items-center justify-center shrink-0">
              <PackageCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 id="track-title" className="font-display text-xl font-semibold text-[#172422]">
                Track Your Order
              </h2>
              <p className="text-xs text-[#5A6D6A]">
                Dispatched within 5 working days
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order tracker dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A6D6A] hover:bg-[#EDF2F0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {lastOrder ? (
          <div className="mt-5 rounded-2xl bg-[#F6F8F7] p-4 space-y-2">
            <div className="space-y-1">
              <p className="text-[11px] font-medium text-[#667875]">
                Most recent order on this device
              </p>
              <p className="text-sm font-bold text-[#0E3A34] tabular-nums">
                {lastOrder.createdAt} · {formatPKR(lastOrder.total)}
              </p>
              <p className="text-xs text-[#4F615E]">
                {lastOrder.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                {lastOrder.city}
              </p>
              <p className="text-xs text-[#0E3A34] font-medium pt-0.5">
                Your unique order ID will be emailed to you, from which you can track your order.
              </p>
            </div>
            <button
              type="button"
              disabled={downloading}
              onClick={async () => {
                setDownloading(true);
                try {
                  await downloadReceiptPng(lastOrder);
                } finally {
                  setDownloading(false);
                }
              }}
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E3A34] hover:underline disabled:opacity-60 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading ? 'Preparing receipt...' : 'Download receipt (PNG)'}</span>
            </button>
          </div>
        ) : (
          <p className="mt-5 text-sm text-[#4F615E] leading-relaxed">
            Your unique order ID will be emailed to you, from which you can track your order on our live parcel tracker.
          </p>
        )}

        <div className="mt-5 space-y-2.5">
          <a
            href={BRAND_INFO.trackOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 w-full rounded-2xl bg-[#0E3A34] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#164C44] transition"
          >
            <span>Open Track My Jewels</span>
            <ExternalLink className="w-4 h-4" />
          </a>
          <a
            href={BRAND_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 w-full rounded-2xl bg-[#EEF3F1] text-[#0E3A34] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#E1EAE7] transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Ask about an order on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
