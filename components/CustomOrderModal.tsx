import { useEffect, useState } from 'react';
import { ExternalLink, MessageCircle, X } from 'lucide-react';
import { BRAND_INFO } from '../data/catalog';
import { WireOption } from '../types';

interface CustomOrderModalProps {
  open: boolean;
  onClose: () => void;
}

const STYLE_OPTIONS = [
  'Drop Earrings',
  'Stud Earrings',
  'Wire Hoops',
  'Chandelier Earrings',
  'Wire-Wrapped Ring',
  'Matching Set',
];

const STONE_OPTIONS = [
  'Freshwater Pearl',
  'Garnet / Crimson',
  'Sapphire / Blue',
  'Emerald / Green',
  'Lavender / Amethyst',
  'Rose Quartz / Pink',
];

export function CustomOrderModal({ open, onClose }: CustomOrderModalProps) {
  const [style, setStyle] = useState(STYLE_OPTIONS[0]);
  const [stone, setStone] = useState(STONE_OPTIONS[0]);
  const [wire, setWire] = useState<WireOption>('brass');
  const [details, setDetails] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const waText = encodeURIComponent(
    `Assalam o Alaikum Joaillerie by Inayah Yousuf!\nI'd love to request a custom piece:\n- Style: ${style}\n- Gemstone / Bead: ${stone}\n- Wire: ${wire === 'copper' ? 'Copper wire (confirm charges)' : 'Brass golden wire'}\n${details.trim() ? `- Details / Inspiration: ${details.trim()}` : ''}`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="custom-title" className="font-display text-2xl font-semibold text-[#172422]">
              Book a Custom Jewel
            </h2>
            <p className="text-xs text-[#5A6D6A] mt-0.5">
              Personalize a design with your preferred bead and wire.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom jewel dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A6D6A] hover:bg-[#EDF2F0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#2A3937] block mb-1.5">
              Base style
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DCE4E1] px-3 text-sm bg-white focus:outline-none focus:border-[#0E3A34]"
            >
              {STYLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#2A3937] block mb-1.5">
              Gemstone or bead tone
            </label>
            <select
              value={stone}
              onChange={(e) => setStone(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DCE4E1] px-3 text-sm bg-white focus:outline-none focus:border-[#0E3A34]"
            >
              {STONE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#2A3937] mb-1.5">Wire choice</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setWire('brass')}
                className={`h-10 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  wire === 'brass'
                    ? 'border-[#0E3A34] bg-[#EEF3F1] text-[#0E3A34]'
                    : 'border-[#DCE4E1] text-[#4A5C59]'
                }`}
              >
                Brass (Standard)
              </button>
              <button
                type="button"
                onClick={() => setWire('copper')}
                className={`h-10 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  wire === 'copper'
                    ? 'border-[#0E3A34] bg-[#EEF3F1] text-[#0E3A34]'
                    : 'border-[#DCE4E1] text-[#4A5C59]'
                }`}
              >
                Copper (Upgrade)
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#2A3937] block mb-1.5">
              Notes or outfit colours
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share size preference, occasion, or reference design..."
              className="w-full rounded-xl border border-[#DCE4E1] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0E3A34] resize-none"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <a
            href={`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 rounded-2xl bg-[#0E3A34] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#164C44] transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Request on WhatsApp</span>
          </a>
          <a
            href={BRAND_INFO.customJewelFormUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 rounded-2xl bg-[#EEF3F1] text-[#0E3A34] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#E1EAE7] transition"
          >
            <span>Open Official Custom Jewel Form</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
