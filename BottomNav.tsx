import { Bell, Compass, Home, ShoppingBag, UserCircle2 } from 'lucide-react';
import { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  cartCount: number;
  offerBadgeCount: number;
  onSelectTab: (tab: NavTab) => void;
}

export function BottomNav({
  activeTab,
  cartCount,
  offerBadgeCount,
  onSelectTab,
}: BottomNavProps) {
  const tabs: Array<{
    id: NavTab;
    label: string;
    icon: typeof Home;
    badge?: number;
    badgeTone?: 'red' | 'gold';
  }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    {
      id: 'bag',
      label: 'Bag',
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : undefined,
      badgeTone: 'gold',
    },
    {
      id: 'offers',
      label: 'Offers',
      icon: Bell,
      badge: offerBadgeCount > 0 ? offerBadgeCount : undefined,
      badgeTone: 'red',
    },
    { id: 'atelier', label: 'Atelier', icon: UserCircle2 },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto mx-auto w-full lg:max-w-xl bg-[#0E3A34] text-white rounded-t-[26px] bottom-nav-shadow px-2 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-center">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`relative flex flex-col items-center justify-center min-h-[48px] py-1 rounded-2xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                  isActive ? 'text-white' : 'text-white/65 hover:text-white/90'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="relative flex items-center justify-center">
                  <Icon
                    className={`w-[22px] h-[22px] transition-transform ${
                      isActive ? 'stroke-[2.2] scale-105' : 'stroke-[1.7]'
                    }`}
                  />
                  {tab.badge !== undefined && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center leading-none tabular-nums ${
                        tab.badgeTone === 'red'
                          ? 'bg-[#E53935] text-white'
                          : 'bg-[#E8CFA0] text-[#0E3A34]'
                      }`}
                    >
                      {tab.badge > 99 ? '99+' : tab.badge}
                    </span>
                  )}
                </span>
                <span
                  className={`mt-1 text-[10.5px] leading-none tracking-tight whitespace-nowrap ${
                    isActive ? 'font-semibold text-white' : 'font-medium text-white/70'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
