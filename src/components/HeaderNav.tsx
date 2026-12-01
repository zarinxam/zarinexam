import React from 'react';
import { Home, Layers, Info, Users, ShoppingBag, UserCheck } from 'lucide-react';

interface HeaderNavProps {
  cartCount: number;
  hasProfile: boolean;
  activeSection: string;
  onNavigate: (id: string) => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  cartCount,
  hasProfile,
  activeSection,
  onNavigate,
}) => {
  const navItems = [
    { id: 'hero', label: 'خانه', icon: Home },
    { id: 'about', label: 'درباره ما', icon: Info },
    { id: 'services', label: 'خدمات', icon: Layers },
    { id: 'team', label: 'تیم ما', icon: Users },
    { id: 'profile-order', label: 'پروفایل و سفارش', icon: UserCheck },
  ];

  return (
    <>
      {/* Top Bar — 3 clean zones separated by gap-8 */}
      <header className="fixed top-0 inset-x-0 z-50 bg-[#121416]/85 backdrop-blur-xl border-b border-white/5">
        <div className="h-16 lg:h-20 max-w-7xl mx-auto px-4 md:px-10 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('hero')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E9D19B] rounded-lg"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E9D19B] via-[#d2b477] to-[#94743E] p-[1px] flex items-center justify-center shrink-0">
              <div className="w-full h-full rounded-[11px] bg-[#202327] flex items-center justify-center">
                <span className="text-[#E9D19B] font-black text-base">Z</span>
              </div>
            </div>
            <span className="font-bold text-base lg:text-lg tracking-tight text-[#e2e2e5]">
              زرین‌اکزم <span className="text-[#d2b477] font-semibold">| Zarinxam</span>
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="منوی اصلی"
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`whitespace-nowrap shrink-0 px-2 py-1.5 transition-colors cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-[#E9D19B] ${
                    isActive
                      ? 'text-[#E9D19B] border-[#E9D19B] font-semibold'
                      : 'text-[#d0c5b5] border-transparent hover:text-[#e2e2e5] hover:border-white/20'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action & Cart Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('cart-invoice')}
              aria-label="سبد سفارش و فاکتور"
              className="relative h-10 px-3 rounded-xl bg-[#202327] border border-[#d2b477]/20 text-[#e2e2e5] hover:border-[#E9D19B]/60 hover:text-[#E9D19B] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-[#E9D19B]" />
              <span className="hidden sm:inline text-xs font-semibold">سبد</span>
              <span className="tabular-nums text-xs font-bold px-1.5 py-0.5 rounded-md bg-[#E9D19B]/15 text-[#E9D19B]">
                {cartCount.toLocaleString('fa-IR')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile-order')}
              className="h-10 px-4 rounded-xl bg-gradient-to-l from-[#E9D19B] via-[#d2b477] to-[#94743E] text-[#261a00] text-xs lg:text-sm font-bold whitespace-nowrap shrink-0 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4 shrink-0" />
              <span>{hasProfile ? 'پروفایل و فاکتور' : 'ثبت پروفایل / سفارش'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar — compact <= 64px height */}
      <nav
        aria-label="ناوبری موبایل"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#121416]/90 backdrop-blur-xl border-t border-white/10"
      >
        <div className="h-16 px-2 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 min-w-[56px] h-12 rounded-xl transition-colors cursor-pointer ${
                  isActive ? 'text-[#E9D19B] font-semibold' : 'text-[#B9BFC6] hover:text-[#E9D19B]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] whitespace-nowrap">{item.label}</span>
                {item.id === 'profile-order' && cartCount > 0 && (
                  <span className="absolute top-1 left-2 min-w-[16px] h-4 px-1 rounded-full bg-[#E9D19B] text-[#261a00] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {cartCount.toLocaleString('fa-IR')}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
