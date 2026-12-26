/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { AtelierView } from './components/AtelierView';
import { BagView } from './components/BagView';
import { BottomNav } from './components/BottomNav';
import { CustomOrderModal } from './components/CustomOrderModal';
import { ExploreView } from './components/ExploreView';
import { HomeDashboard } from './components/HomeDashboard';
import { InstallBanner } from './components/InstallBanner';
import { KundanAnnouncement } from './components/KundanAnnouncement';
import { NewYearSaleModal } from './components/NewYearSaleModal';
import { OffersView } from './components/OffersView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { QrCodeModal } from './components/QrCodeModal';
import { TrackOrderModal } from './components/TrackOrderModal';
import { OFFERS } from './data/catalog';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  CartItem,
  NavTab,
  PlacedOrder,
  Product,
  ProductCategory,
  WireOption,
} from './types';
import { calculateCartTotals, isNewYearSaleDatePKT } from './utils/bundles';

const CART_KEY = 'joaillerie_cart_v1';
const WISHLIST_KEY = 'joaillerie_wishlist_v1';
const LAST_ORDER_KEY = 'joaillerie_last_order_v1';
const OFFERS_SEEN_KEY = 'joaillerie_offers_seen_v1';
const NEW_YEAR_SALE_SEEN_KEY = 'joaillerie_new_year_sale_2027_seen_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [exploreCategory, setExploreCategory] = useState<ProductCategory>('All');
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(CART_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage(WISHLIST_KEY, [])
  );
  const [lastOrder, setLastOrder] = useState<PlacedOrder | null>(() =>
    readStorage(LAST_ORDER_KEY, null)
  );
  const [offersSeen, setOffersSeen] = useState<boolean>(() =>
    readStorage(OFFERS_SEEN_KEY, false)
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [installNotice, setInstallNotice] = useState<'cancelled' | 'unavailable' | null>(null);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);
  const [promptCancelled, setPromptCancelled] = useState(false);
  const [kundanNoticeDismissed, setKundanNoticeDismissed] = useState(false);
  const [newYearSaleOpen, setNewYearSaleOpen] = useState(false);
  const [previewMode] = useState<'new-year-sale' | 'kundan' | null>(() => {
    if (typeof window === 'undefined') return null;
    const param = new URLSearchParams(window.location.search).get('preview');
    if (param === 'new-year-sale' || param === 'kundan') return param;
    return null;
  });
  const newYearShownRef = useRef(false);
  const { isInstallable, isInstalled, isStandalone, install } = usePWAInstall();

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      if (lastOrder) {
        localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(lastOrder));
      }
    } catch {
      // ignore
    }
  }, [lastOrder]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!installNotice) return;
    const t = setTimeout(() => setInstallNotice(null), 6000);
    return () => clearTimeout(t);
  }, [installNotice]);

  useEffect(() => {
    if (previewMode === 'new-year-sale') {
      setNewYearSaleOpen(true);
      return;
    }

    if (!isStandalone) {
      setNewYearSaleOpen(false);
      return;
    }

    const evaluateNewYearSale = () => {
      if (!isNewYearSaleDatePKT()) {
        setNewYearSaleOpen(false);
        return;
      }
      if (newYearShownRef.current) return;
      try {
        if (localStorage.getItem(NEW_YEAR_SALE_SEEN_KEY) === 'true') {
          newYearShownRef.current = true;
          return;
        }
        localStorage.setItem(NEW_YEAR_SALE_SEEN_KEY, 'true');
      } catch {
        // Fallback: newYearShownRef still limits display to once per session
      }
      newYearShownRef.current = true;
      setNewYearSaleOpen(true);
    };

    evaluateNewYearSale();
    const interval = window.setInterval(evaluateNewYearSale, 60_000);
    return () => window.clearInterval(interval);
  }, [isStandalone, previewMode]);

  const totals = useMemo(() => calculateCartTotals(cart), [cart]);

  const navigateTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === 'offers' && !offersSeen) {
      setOffersSeen(true);
      try {
        localStorage.setItem(OFFERS_SEEN_KEY, 'true');
      } catch {
        // ignore
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCollection = (category: ProductCategory) => {
    setExploreCategory(category);
    navigateTab('explore');
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      setToast(exists ? 'Removed from saved' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleAddToBag = (product: Product, wire: WireOption = 'brass') => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.wire === wire
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { productId: product.id, quantity: 1, wire }];
    });
    setToast(`Added ${product.name}`);
  };

  const handleUpdateQty = (productId: string, wire: WireOption, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.wire === wire
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, wire: WireOption) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.wire === wire)
      )
    );
    setToast('Removed from bag');
  };

  const handlePlaceOrder = (order: PlacedOrder) => {
    setLastOrder(order);
    setCart([]);
  };

  const handleInstallClick = async () => {
    const outcome = await install();
    if (outcome === 'accepted') {
      setInstallNotice(null);
      setInstallBannerDismissed(true);
      setPromptCancelled(false);
      setToast('Installing Joaillerie…');
    } else if (outcome === 'dismissed') {
      setPromptCancelled(true);
      setInstallBannerDismissed(true);
    } else {
      setInstallNotice(promptCancelled ? 'cancelled' : 'unavailable');
    }
  };

  return (
    <div className="min-h-screen bg-[#0E3A34] flex flex-col">
      {/* Curved Deep Emerald Header */}
      <AppHeader
        activeTab={activeTab}
        itemCount={totals.itemCount}
        showInstall={!isInstalled}
        onInstallClick={handleInstallClick}
        onOpenQr={() => setQrOpen(true)}
        onNavigateHome={() => navigateTab('home')}
      />

      {/* Overlapping White Rounded-Top Sheet — Signature reference layout */}
      <main className="relative -mt-7 flex-1 bg-[#F7F9F8] rounded-t-[30px] shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-7 sm:pt-9 pb-28 sm:pb-32">
          {activeTab === 'home' && (
            <HomeDashboard
              wishlistIds={wishlistIds}
              onOpenCollection={openCollection}
              onOpenOffers={() => navigateTab('offers')}
              onOpenBag={() => navigateTab('bag')}
              onOpenCustom={() => setCustomOpen(true)}
              onOpenArtisan={() => navigateTab('atelier')}
              onOpenTrack={() => setTrackOpen(true)}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onToggleWishlist={handleToggleWishlist}
            />
          )}

          {activeTab === 'explore' && (
            <ExploreView
              selectedCategory={exploreCategory}
              onChangeCategory={setExploreCategory}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onQuickAdd={(p) => handleAddToBag(p, 'brass')}
            />
          )}

          {activeTab === 'bag' && (
            <BagView
              cart={cart}
              lastOrder={lastOrder}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onPlaceOrder={handlePlaceOrder}
              onExplore={() => openCollection('All')}
            />
          )}

          {activeTab === 'offers' && (
            <OffersView
              onBuildBundle={(cat) => openCollection(cat)}
              onOpenCustom={() => setCustomOpen(true)}
            />
          )}

          {activeTab === 'atelier' && (
            <AtelierView onOpenCustom={() => setCustomOpen(true)} />
          )}
        </div>
      </main>

      {/* Subtle Install Notice (never asks to add to home screen) */}
      {installNotice && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#0E3A34] text-white border border-[#E8CFA0]/45 shadow-[0_14px_34px_rgba(0,0,0,0.28)] px-4 py-3 flex items-center justify-between gap-3 animate-fade-in"
        >
          <p className="text-xs sm:text-[13px] leading-snug text-white/95">
            {installNotice === 'cancelled'
              ? 'You cancelled the install prompt. Reload to trigger the download dialog again.'
              : 'Use the install icon in your Chrome address bar to download the app.'}
          </p>
          {installNotice === 'cancelled' && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#E8CFA0] px-3 py-1.5 text-[11px] font-semibold text-[#0E3A34] hover:bg-[#DFC18A] transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reload
            </button>
          )}
        </div>
      )}

      {/* Subtle Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#172422] text-white px-4 py-2 text-xs font-medium shadow-lg whitespace-nowrap max-w-[90vw] truncate animate-fade-in"
        >
          {toast}
        </div>
      )}

      {/* Floating Install App Card — appears when native app install is ready */}
      <InstallBanner
        isInstalled={!isInstallable || isInstalled}
        dismissed={installBannerDismissed}
        onInstallClick={handleInstallClick}
        onDismiss={() => setInstallBannerDismissed(true)}
      />

      {/* Curved Deep Emerald 5-Tab Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        cartCount={totals.itemCount}
        offerBadgeCount={offersSeen ? 0 : OFFERS.length}
        onSelectTab={navigateTab}
      />

      {/* App-Only New Kundan Jewellery Collection Notification */}
      {(isStandalone || previewMode === 'kundan') &&
        !kundanNoticeDismissed &&
        !newYearSaleOpen &&
        !installNotice && (
          <KundanAnnouncement
            onViewCollection={() => {
              setKundanNoticeDismissed(true);
              openCollection('Kundan Jewellery');
            }}
            onDismiss={() => setKundanNoticeDismissed(true)}
          />
        )}

      {/* App-Only New Year Sale Pop-up — 1 January 2027 (PKT) Only */}
      {((isStandalone && isNewYearSaleDatePKT()) || previewMode === 'new-year-sale') &&
        newYearSaleOpen && (
          <NewYearSaleModal
            open={newYearSaleOpen}
            onClose={() => setNewYearSaleOpen(false)}
            onShopNow={() => {
              setNewYearSaleOpen(false);
              openCollection('All');
            }}
          />
        )}

      {/* Interactive Modals */}
      <ProductDetailModal
        product={selectedProduct}
        wished={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
      />
      <QrCodeModal open={qrOpen} onClose={() => setQrOpen(false)} />
      <CustomOrderModal open={customOpen} onClose={() => setCustomOpen(false)} />
      <TrackOrderModal
        open={trackOpen}
        lastOrder={lastOrder}
        onClose={() => setTrackOpen(false)}
      />
    </div>
  );
}
