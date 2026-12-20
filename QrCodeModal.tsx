import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { BRAND_INFO } from '../data/catalog';

interface QrCodeModalProps {
  open: boolean;
  onClose: () => void;
}

type QrTarget = 'store' | 'instagram' | 'whatsapp';

const TARGETS: Record<
  QrTarget,
  { label: string; title: string; subtitle: string; url: string }
> = {
  store: {
    label: 'Boutique',
    title: 'Joaillerie Storefront',
    subtitle: 'Scan to open the official website',
    url: BRAND_INFO.siteUrl,
  },
  instagram: {
    label: 'Instagram',
    title: BRAND_INFO.instagramHandle,
    subtitle: 'Scan to view new arrivals & reels',
    url: BRAND_INFO.instagramUrl,
  },
  whatsapp: {
    label: 'WhatsApp',
    title: 'Chat on WhatsApp',
    subtitle: 'Scan to message the atelier directly',
    url: BRAND_INFO.whatsappUrl,
  },
};

export function QrCodeModal({ open, onClose }: QrCodeModalProps) {
  const [target, setTarget] = useState<QrTarget>('store');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const current = TARGETS[target];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-sm bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="qr-title" className="font-display text-xl font-semibold text-[#172422]">
              Share Joaillerie
            </h2>
            <p className="text-xs text-[#5A6D6A] mt-0.5">{current.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR card"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A6D6A] hover:bg-[#EDF2F0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Target Switcher */}
        <div className="mt-4 grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#EEF3F1]">
          {(Object.keys(TARGETS) as QrTarget[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTarget(key);
                setCopied(false);
              }}
              className={`h-9 rounded-xl text-xs font-semibold transition cursor-pointer ${
                target === key
                  ? 'bg-white text-[#0E3A34] shadow-xs'
                  : 'text-[#526562] hover:text-[#0E3A34]'
              }`}
            >
              {TARGETS[key].label}
            </button>
          ))}
        </div>

        {/* Real scannable QR code */}
        <div className="mt-5 rounded-3xl bg-[#F7F9F8] p-6 flex flex-col items-center">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <QRCodeSVG
              value={current.url}
              size={180}
              bgColor="#FFFFFF"
              fgColor="#0E3A34"
              level="M"
            />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#172422]">{current.title}</p>
          <p className="text-[11px] text-[#667875] mt-0.5 truncate max-w-full">
            {current.url.replace(/^https?:\/\//, '')}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="h-11 rounded-2xl bg-[#EEF3F1] text-[#0E3A34] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#E1EAE7] transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <a
            href={current.url}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 rounded-2xl bg-[#0E3A34] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#164C44] transition"
          >
            <span>Open Link</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
