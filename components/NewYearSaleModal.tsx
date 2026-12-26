import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import { assetUrl } from '../assetUrl';

interface NewYearSaleModalProps {
  open: boolean;
  onClose: () => void;
  onShopNow: () => void;
}

const PROMO_CODE = 'INAYAH27';
const NEW_YEAR_IMAGE = assetUrl(
  '/assets/joaillerie/d0596b09-7b4d-435c-a9d9-e5e9dd011d96_22c4e6f9.png'
);

export function NewYearSaleModal({
  open,
  onClose,
  onShopNow,
}: NewYearSaleModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = PROMO_CODE;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] px-4 py-5 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="New Year Sale 2027"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm max-h-[92vh] rounded-[24px] bg-[#0E3A34] overflow-hidden shadow-2xl border border-[#E8CFA0]/45 flex flex-col animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close New Year Sale pop-up"
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/45 text-white backdrop-blur-sm flex items-center justify-center hover:bg-black/65 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Supplied New Year Sale Artwork */}
        <button
          type="button"
          onClick={onShopNow}
          aria-label="New Year Sale is live — Enjoy 10% off with code INAYAH27. Shop now."
          className="block w-full overflow-hidden bg-[#EADBC8] cursor-pointer focus-visible:outline-none min-h-0 flex-1"
        >
          <img
            src={NEW_YEAR_IMAGE}
            alt="Happy New Year 2027 — New Year Sale is live! Enjoy 10% off your order. Use code INAYAH27. Shop now."
            className="w-full h-full max-h-[calc(92vh-72px)] object-contain mx-auto block"
          />
        </button>

        {/* Compact Copy Code + Shop Now Bar */}
        <div className="px-4 py-3 bg-[#0E3A34] border-t border-[#E8CFA0]/25 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy promo code INAYAH27"
            className={`h-11 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 border ${
              copied
                ? 'bg-[#E8CFA0] text-[#0E3A34] border-[#E8CFA0]'
                : 'bg-white/10 text-[#E8CFA0] border-[#E8CFA0]/35 hover:bg-white/15'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.4]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="font-mono tracking-wide">{PROMO_CODE}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onShopNow}
            className="flex-1 h-11 rounded-xl bg-[#E8CFA0] text-[#0E3A34] text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#DFC18A] active:scale-[0.98] transition cursor-pointer"
          >
            <span>Shop Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
