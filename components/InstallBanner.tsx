import { Download, X } from 'lucide-react';
import { BRAND_INFO } from '../data/catalog';

interface InstallBannerProps {
  isInstalled: boolean;
  dismissed: boolean;
  onInstallClick: () => void;
  onDismiss: () => void;
}

export function InstallBanner({
  isInstalled,
  dismissed,
  onInstallClick,
  onDismiss,
}: InstallBannerProps) {
  if (isInstalled || dismissed) {
    return null;
  }

  return (
    <aside
      aria-label="Install Joaillerie App"
      className="no-print fixed bottom-[88px] right-4 sm:right-6 z-40 w-[calc(100%-2rem)] max-w-[330px] rounded-2xl bg-white border border-[#E3EAE7] shadow-[0_14px_40px_rgba(14,58,52,0.2)] p-4 animate-sheet-up"
    >
      <div className="flex items-start gap-3">
        <img
          src={import.meta.env.BASE_URL + "pwa-192x192.png"}
          alt={BRAND_INFO.name}
          className="w-11 h-11 rounded-xl object-cover shrink-0 bg-[#0E3A34] ring-1 ring-[#0E3A34]/10"
        />
        <div className="flex-1 min-w-0 pr-5">
          <h3 className="text-sm font-semibold text-[#172422] leading-tight">
            Install Joaillerie App
          </h3>
          <p className="text-[11.5px] leading-snug text-[#5A6D6A] mt-1">
            Install Joaillerie as a standalone app for quick, effortless browsing.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss install prompt"
          className="absolute top-3 right-3 p-1 rounded-full text-[#788885] hover:text-[#172422] hover:bg-[#F2F5F4] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onInstallClick}
          className="h-9 rounded-xl bg-[#0E3A34] text-white text-xs font-semibold hover:bg-[#164C44] active:scale-[0.98] transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>Install App</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="h-9 rounded-xl bg-[#F2F5F4] text-[#4A5C59] text-xs font-semibold hover:bg-[#E7ECEA] active:scale-[0.98] transition cursor-pointer"
        >
          Maybe Later
        </button>
      </div>
    </aside>
  );
}
