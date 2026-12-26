import { ArrowRight, Sparkles, X } from 'lucide-react';

interface KundanAnnouncementProps {
  onViewCollection: () => void;
  onDismiss: () => void;
}

export function KundanAnnouncement({
  onViewCollection,
  onDismiss,
}: KundanAnnouncementProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="New Kundan Jewellery Collection announcement"
      className="no-print fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#0E3A34] text-white border border-[#E8CFA0]/45 shadow-[0_16px_38px_rgba(0,0,0,0.28)] p-4 animate-fade-in"
    >
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#E8CFA0]/15 text-[#E8CFA0] border border-[#E8CFA0]/30 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 stroke-[1.9]" />
        </span>

        <div className="min-w-0 flex-1 pr-5">
          <h2 className="font-display text-sm sm:text-[15px] font-semibold text-[#E8CFA0] leading-tight">
            Kundan Jewellery Collection
          </h2>
          <p className="mt-1 text-xs sm:text-[13px] text-white/90 leading-relaxed">
            Introducing our new Kundan Jewellery Collection! Explore our latest additions, now available in a dedicated Kundan Jewellery section.
          </p>

          <div className="mt-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onViewCollection}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E8CFA0] px-4 py-2 text-xs font-semibold text-[#0E3A34] shadow-sm hover:bg-[#DFC18A] active:scale-[0.98] transition cursor-pointer"
            >
              <span>View Collection</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss announcement"
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
