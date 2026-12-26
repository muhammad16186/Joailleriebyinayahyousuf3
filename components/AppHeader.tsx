import { ArrowLeft, Download, QrCode } from 'lucide-react';
import { assetUrl } from '../assetUrl';
import { BRAND_INFO, PRODUCTS } from '../data/catalog';
import { NavTab } from '../types';

interface AppHeaderProps {
  activeTab: NavTab;
  itemCount: number;
  showInstall: boolean;
  onInstallClick: () => void;
  onOpenQr: () => void;
  onNavigateHome: () => void;
}

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  home: {
    title: 'Joaillerie by Inayah Yousuf',
    subtitle: 'Handcrafted Elegance',
  },
  explore: {
    title: 'Explore Collection',
    subtitle: `${PRODUCTS.length} handmade designs`,
  },
  bag: {
    title: 'Your Shopping Bag',
    subtitle: 'Free shipping above Rs. 2,500',
  },
  offers: {
    title: 'Exciting Offers',
    subtitle: 'Exclusive trio bundles & atelier updates',
  },
  atelier: {
    title: 'Atelier & Care',
    subtitle: 'Meet Inayah Yousuf, policies & FAQ',
  },
};

export function AppHeader({
  activeTab,
  itemCount,
  showInstall,
  onInstallClick,
  onOpenQr,
  onNavigateHome,
}: AppHeaderProps) {
  const isHome = activeTab === 'home';
  const meta = TAB_TITLES[activeTab];

  return (
    <header className="relative bg-[#0E3A34] text-white overflow-hidden">
      {/* Subtle decorative radial shimmer matching brand gold without breaking clean flat tone */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(214,182,124,0.45) 0%, rgba(14,58,52,0) 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-8 pt-5 pb-12 sm:pt-6 sm:pb-14">
        {/* Top Row: Brand left, Install + QR Code pills right */}
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            {!isHome ? (
              <button
                type="button"
                onClick={onNavigateHome}
                className="min-h-[40px] min-w-[38px] sm:min-w-[40px] -ml-1.5 flex items-center justify-center rounded-full text-white/90 hover:bg-white/10 active:scale-95 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                aria-label="Back to Home"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <img
                src={assetUrl(BRAND_INFO.logoImage)}
                alt="Joaillerie emblem"
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain mix-blend-lighten shrink-0 rounded-full"
              />
            )}
            <button
              type="button"
              onClick={onNavigateHome}
              className="font-display text-xl sm:text-[26px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded"
            >
              {BRAND_INFO.shortName}
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {showInstall && (
              <button
                type="button"
                onClick={onInstallClick}
                aria-label="Install Joaillerie app"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8CFA0] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#0E3A34] shadow-sm hover:bg-[#DFC18A] active:scale-[0.97] transition whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
                <span>Install</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenQr}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#0E3A34] shadow-sm hover:bg-[#F3F6F5] active:scale-[0.97] transition whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B67C]"
            >
              <QrCode className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
              <span className="hidden min-[380px]:inline">QR Code</span>
              <span className="min-[380px]:hidden">QR</span>
            </button>
          </div>
        </div>

        {/* Hero Greeting Row — full on Home, concise on inner tabs */}
        {isHome ? (
          <div className="mt-7 sm:mt-8 flex items-center justify-between gap-4">
            <div className="min-w-0 max-w-md lg:max-w-xl">
              <p className="text-[24px] leading-[1.24] sm:text-3xl lg:text-[38px] font-medium tracking-tight text-white [text-wrap:balance]">
                <span className="block font-normal text-white/85 text-[18px] sm:text-xl mb-0.5">
                  Welcome to,
                </span>
                <span className="block font-display font-semibold">
                  Joaillerie by
                </span>
                <span className="block font-display font-semibold text-[#E8CFA0]">
                  Inayah Yousuf
                </span>
              </p>
              <p className="hidden sm:block mt-3 text-sm text-white/80 max-w-md leading-relaxed">
                {BRAND_INFO.tagline}
              </p>
              {itemCount > 0 && (
                <p className="mt-2 sm:mt-3 text-xs text-[#E8CFA0] font-medium">
                  {itemCount} {itemCount === 1 ? 'piece' : 'pieces'} currently in your bag
                </p>
              )}
            </div>

            {/* Right-side decorative brand mark illustration seamlessly blended onto deep emerald */}
            <div className="shrink-0 relative flex items-center justify-center w-[132px] h-[132px] sm:w-[168px] sm:h-[168px] lg:w-[210px] lg:h-[210px]">
              <img
                src={assetUrl(BRAND_INFO.logoImage)}
                alt="Joaillerie wire-wrapped portrait emblem"
                className="w-full h-full object-contain mix-blend-lighten opacity-95 select-none pointer-events-none"
              />
            </div>
          </div>
        ) : (
          <div className="mt-5 pb-1">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              {meta.title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-white/75">{meta.subtitle}</p>
          </div>
        )}
      </div>
    </header>
  );
}
