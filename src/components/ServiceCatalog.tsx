import React, { useMemo, useState, useEffect } from 'react';
import {
  Search,
  Info,
  Plus,
  Check,
  X,
  SlidersHorizontal,
  ExternalLink,
  Sparkles,
  Flame,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { RAHNEXT_URL, SERVICE_CATEGORIES } from '../data/zarinxamData';
import { CartItem, ServiceCategory, ServiceItem } from '../types';
import { formatToman } from '../utils/formatters';

interface ServiceCatalogProps {
  cart: CartItem[];
  selectedPrices: Record<string, number>;
  activeCategoryKey?: string;
  onCategoryChange?: (key: string) => void;
  onUpdateSelectedPrice: (itemId: string, price: number) => void;
  onAddToCart: (item: CartItem) => void;
  onRemoveFromCart: (itemId: string) => void;
}

export const ServiceCatalog: React.FC<ServiceCatalogProps> = ({
  cart,
  selectedPrices,
  activeCategoryKey: controlledCategoryKey,
  onCategoryChange,
  onUpdateSelectedPrice,
  onAddToCart,
  onRemoveFromCart,
}) => {
  const [internalCategoryKey, setInternalCategoryKey] = useState<string>('all');
  const activeCategoryKey = controlledCategoryKey ?? internalCategoryKey;
  const setActiveCategoryKey = (key: string) => {
    setInternalCategoryKey(key);
    if (onCategoryChange) onCategoryChange(key);
  };
  const [surgingId, setSurgingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRangeIds, setExpandedRangeIds] = useState<Record<string, boolean>>({});
  const [confirmedRangeIds, setConfirmedRangeIds] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({
    'service-notes-0': 'notes-summary',
  });
  const [modalItem, setModalItem] = useState<{
    categoryTitle: string;
    item: ServiceItem;
    effectivePrice: number;
    selectedOptionLabel?: string;
  } | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalItem(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SERVICE_CATEGORIES.filter(
      (cat) => activeCategoryKey === 'all' || cat.key === activeCategoryKey
    )
      .map((cat) => {
        if (!q) return cat;
        const matchingItems = cat.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q) ||
            item.details.description.toLowerCase().includes(q)
        );
        return { ...cat, items: matchingItems };
      })
      .filter((cat) => cat.items.length > 0);
  }, [activeCategoryKey, searchQuery]);

  const getEffectivePrice = (cat: ServiceCategory, item: ServiceItem): number => {
    if (item.options && item.options.length > 0) {
      const optId = selectedOptions[item.id] || item.options[0].id;
      const found = item.options.find((o) => o.id === optId) || item.options[0];
      return found.price;
    }
    if (item.isRange && item.minPrice !== undefined) {
      return selectedPrices[item.id] ?? item.minPrice;
    }
    if (cat.hasExamDiscount && item.price && item.price > 0) {
      return Math.round(item.price * 0.75);
    }
    return item.price ?? 0;
  };

  const handleRangeInputChange = (
    itemId: string,
    rawVal: string,
    minPrice: number,
    maxPrice: number
  ) => {
    const parsed = parseInt(rawVal.replace(/[^\d]/g, ''), 10);
    if (Number.isNaN(parsed)) {
      onUpdateSelectedPrice(itemId, minPrice);
      return;
    }
    const clamped = Math.min(maxPrice, Math.max(minPrice, Math.round(parsed / 1000) * 1000));
    onUpdateSelectedPrice(itemId, clamped);
    setConfirmedRangeIds((prev) => ({ ...prev, [itemId]: false }));
  };

  const handleSelectStep = (itemId: string, price: number) => {
    onUpdateSelectedPrice(itemId, price);
    setConfirmedRangeIds((prev) => ({ ...prev, [itemId]: false }));
  };

  const handleConfirmRangePrice = (itemId: string) => {
    setConfirmedRangeIds((prev) => ({ ...prev, [itemId]: true }));
  };

  const handleAddItem = (cat: ServiceCategory, item: ServiceItem) => {
    const effectivePrice = getEffectivePrice(cat, item);
    const hasDiscount = Boolean(cat.hasExamDiscount && item.price && item.price > 0);
    const selectedOpt = item.options
      ? item.options.find((o) => o.id === (selectedOptions[item.id] || item.options![0].id))
      : undefined;

    onAddToCart({
      id: item.id,
      categoryTitle: cat.title,
      name: item.name,
      price: effectivePrice,
      originalPrice: hasDiscount ? item.price : undefined,
      discountPercent: hasDiscount ? 25 : undefined,
      selectedOptionLabel: selectedOpt?.label,
      isRangeItem: Boolean(item.isRange),
    });
  };

  return (
    <section id="services" className="w-full py-12 lg:py-16 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#E9D19B] tracking-wide mb-1">
              کاتالوگ کامل خدمات علمی و پژوهشی
            </p>
            <h2 className="text-2xl lg:text-4xl font-extrabold text-white">
              لیست خدمات مؤسسه زرین‌اکزم
            </h2>
            <p className="text-sm lg:text-base text-[#d0c5b5] mt-2 max-w-2xl">
              برای خدمات دارای بازه قیمتی، مبلغ دلخواه خود را با دقت تنظیم و تأیید کنید یا از پله‌های پیشنهادی انتخاب نمایید.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-80 shrink-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی خدمت (مثلاً پایان‌نامه، مقاله، آزمون)..."
              className="w-full h-11 pr-10 pl-9 rounded-xl bg-[#202327] border border-white/10 text-sm text-[#e2e2e5] placeholder:text-[#B9BFC6]/50 focus:outline-none focus:border-[#E9D19B]"
            />
            <Search className="w-4 h-4 text-[#B9BFC6] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="پاک کردن جستجو"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#B9BFC6] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
          <button
            type="button"
            onClick={() => setActiveCategoryKey('all')}
            className={`px-4 py-2 rounded-xl text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeCategoryKey === 'all'
                ? 'bg-[#E9D19B] text-[#261a00]'
                : 'bg-[#202327] text-[#d0c5b5] border border-white/10 hover:border-[#E9D19B]/40 hover:text-white'
            }`}
          >
            همه خدمات ({SERVICE_CATEGORIES.reduce((acc, c) => acc + c.items.length, 0).toLocaleString('fa-IR')})
          </button>
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveCategoryKey(cat.key)}
              className={`px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategoryKey === cat.key
                  ? 'bg-[#E9D19B] text-[#261a00] font-semibold'
                  : 'bg-[#202327] text-[#d0c5b5] border border-white/10 hover:border-[#E9D19B]/40 hover:text-white'
              }`}
            >
              {cat.id.toLocaleString('fa-IR')}. {cat.title}
            </button>
          ))}
        </div>

        {/* Categories List */}
        {filteredCategories.length === 0 ? (
          <div className="rounded-2xl bg-[#202327] border border-white/10 p-10 text-center">
            <p className="text-base text-[#d0c5b5]">
              خدمتی مطابق عبارت جستجو پیدا نشد. عبارت دیگری امتحان کنید یا فیلتر دسته‌بندی را روی «همه خدمات» قرار دهید.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-12">
            {filteredCategories.map((cat) => (
              <div
                key={cat.key}
                id={`service-cat-${cat.key}`}
                className="flex flex-col gap-5 scroll-mt-24"
              >
                {/* Exam Aid 25% / 50% Discount Banner from htmlZ */}
                {cat.hasExamDiscount && (
                  <div className="rounded-2xl bg-gradient-to-l from-[#202327] via-[#28241b] to-[#202327] border border-[#E9D19B]/40 p-6 text-center shadow-lg">
                    <div className="inline-flex items-center gap-2 text-[#E9D19B] font-extrabold text-lg lg:text-xl mb-2">
                      <Flame className="w-5 h-5 text-[#ff8b7b]" />
                      <span>تخفیف ویژهٔ خدمات آزمون‌یار</span>
                    </div>
                    <p className="text-sm lg:text-base text-[#e2e2e5] leading-relaxed">
                      تخفیف{' '}
                      <span className="font-extrabold text-[#ff8b7b] px-1.5 py-0.5 rounded bg-[#ff8b7b]/15">
                        ۲۵٪
                      </span>{' '}
                      خدمات این بخش به‌دلیل حضور پرشور شما عزیزان اعمال شده است.
                    </p>
                    <p className="text-sm text-[#d0c5b5] mt-1.5">
                      توجه: در صورت استفاده از خدمات این بخش توسط فرد معرفی‌شده به‌وسیله شما، تخفیف{' '}
                      <span className="font-bold text-[#E9D19B]">۵۰٪</span> برای شما لحاظ می‌شود!
                    </p>
                    <p className="text-xs font-bold text-[#ff8b7b] mt-2">
                      مدت تخفیفات محدود — فرصت را غنیمت شمارید
                    </p>
                  </div>
                )}

                {/* Category Heading */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[#E9D19B]/15 text-[#E9D19B] font-extrabold text-sm flex items-center justify-center tabular-nums">
                      {cat.id.toLocaleString('fa-IR')}
                    </span>
                    <h3 className="text-xl lg:text-2xl font-bold text-white">{cat.title}</h3>
                  </div>
                  {cat.badgeText && (
                    <span className="text-xs font-semibold text-[#E9D19B]">{cat.badgeText}</span>
                  )}
                </div>

                {/* Cards Grid */}
                <div
                  className={`grid gap-5 ${
                    cat.items.length === 1
                      ? 'grid-cols-1 lg:grid-cols-2'
                      : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                  }`}
                >
                  {cat.items.map((item) => {
                    const inCart = cart.some((c) => c.id === item.id);
                    const effectivePrice = getEffectivePrice(cat, item);
                    const hasDiscount = Boolean(cat.hasExamDiscount && item.price && item.price > 0);
                    const isRangeExpanded = expandedRangeIds[item.id] || false;
                    const isRangeConfirmed = confirmedRangeIds[item.id] || false;

                    // Compute 5 steps for range services
                    const steps =
                      item.isRange && item.minPrice !== undefined && item.maxPrice !== undefined
                        ? [
                            { label: 'حداقل', val: item.minPrice },
                            {
                              label: 'پایین',
                              val: item.minPrice + Math.round((item.maxPrice - item.minPrice) * 0.25),
                            },
                            {
                              label: 'متوسط',
                              val: item.minPrice + Math.round((item.maxPrice - item.minPrice) * 0.5),
                            },
                            {
                              label: 'بالا',
                              val: item.minPrice + Math.round((item.maxPrice - item.minPrice) * 0.75),
                            },
                            { label: 'حداکثر', val: item.maxPrice },
                          ]
                        : [];

                    return (
                      <article
                        key={item.id}
                        className={`rounded-2xl bg-[#202327] border p-5 flex flex-col justify-between gap-4 transition-colors ${
                          inCart
                            ? 'border-[#E9D19B]/60'
                            : item.vip || item.isNew
                            ? 'border-[#d2b477]/35 hover:border-[#E9D19B]/60'
                            : 'border-white/10 hover:border-[#d2b477]/40'
                        }`}
                      >
                        <div className="flex flex-col gap-3">
                          {/* Quiet metadata line */}
                          {(item.vip || item.isNew || hasDiscount) && (
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#E9D19B]">
                              {item.vip && (
                                <span className="inline-flex items-center gap-1">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>VIP</span>
                                </span>
                              )}
                              {item.isNew && (
                                <span className="inline-flex items-center gap-1">
                                  <BookOpen className="w-3.5 h-3.5" />
                                  <span>خدمت جدید انحصاری</span>
                                </span>
                              )}
                              {hasDiscount && (
                                <>
                                  {item.vip && <span aria-hidden="true">·</span>}
                                  <span className="text-[#ff8b7b]">۲۵٪ تخفیف فعال</span>
                                </>
                              )}
                            </div>
                          )}

                          <h4 className="text-base lg:text-lg font-bold text-white leading-snug">
                            {item.name}
                          </h4>

                          {/* Price Display */}
                          <div className="pt-2 pb-3 border-b border-white/10">
                            {hasDiscount && item.price ? (
                              <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
                                <span className="text-xs text-[#B9BFC6]/70 line-through">
                                  {formatToman(item.price)}
                                </span>
                                <span className="text-lg font-extrabold text-[#E9D19B]">
                                  {formatToman(effectivePrice)}
                                </span>
                              </div>
                            ) : item.isRange && item.minPrice !== undefined && item.maxPrice !== undefined ? (
                              <div className="flex flex-col gap-1 tabular-nums">
                                <span className="text-xs text-[#B9BFC6]">بازه مصوب تعرفه:</span>
                                <span className="text-base font-bold text-[#E9D19B]">
                                  {formatToman(item.minPrice)} تا {formatToman(item.maxPrice)}
                                </span>
                                <span className="text-xs text-[#d0c5b5]">
                                  مبلغ انتخابی فعلی:{' '}
                                  <strong className="text-white">{formatToman(effectivePrice)}</strong>
                                </span>
                              </div>
                            ) : item.options ? (
                              <div className="flex flex-col gap-1 tabular-nums">
                                <span className="text-xs text-[#B9BFC6]">تعرفه بسته انتخابی:</span>
                                <span className="text-lg font-extrabold text-[#E9D19B]">
                                  {formatToman(effectivePrice)}
                                </span>
                              </div>
                            ) : (
                              <div className="tabular-nums">
                                <span className="text-lg font-extrabold text-[#E9D19B]">
                                  {item.priceText || formatToman(item.price ?? 0)}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Options Selector (e.g. Textbook/Notes Authoring from htmlu1/htmlu2) */}
                          {item.options && (
                            <div className="flex flex-col gap-2">
                              <span className="text-xs font-semibold text-[#d0c5b5]">
                                نوع بسته و سطح خلاصه‌سازی:
                              </span>
                              {item.options.map((opt) => {
                                const selected =
                                  (selectedOptions[item.id] || item.options![0].id) === opt.id;
                                return (
                                  <label
                                    key={opt.id}
                                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                                      selected
                                        ? 'bg-[#1a1c1e] border-[#E9D19B]/70'
                                        : 'bg-[#16181a] border-white/10 hover:border-white/25'
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={`opt-${item.id}`}
                                      checked={selected}
                                      onChange={() =>
                                        setSelectedOptions((prev) => ({
                                          ...prev,
                                          [item.id]: opt.id,
                                        }))
                                      }
                                      className="mt-1 accent-[#E9D19B]"
                                    />
                                    <div className="flex flex-col gap-0.5">
                                      <span className="text-xs font-bold text-white">
                                        {opt.label} —{' '}
                                        <span className="text-[#E9D19B] tabular-nums">
                                          {formatToman(opt.price)}
                                        </span>
                                      </span>
                                      <span className="text-[11px] text-[#B9BFC6]">{opt.sublabel}</span>
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          )}

                          {/* Range Price Selector */}
                          {item.isRange && item.minPrice !== undefined && item.maxPrice !== undefined && (
                            <div className="flex flex-col gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedRangeIds((prev) => ({
                                    ...prev,
                                    [item.id]: !prev[item.id],
                                  }))
                                }
                                className="w-full py-2 px-3 rounded-xl bg-[#16181a] border border-white/10 hover:border-[#E9D19B]/50 text-xs font-semibold text-[#E9D19B] flex items-center justify-between cursor-pointer transition-colors"
                              >
                                <span className="flex items-center gap-1.5">
                                  <SlidersHorizontal className="w-3.5 h-3.5" />
                                  <span>تنظیم قیمت دلخواه در بازه</span>
                                </span>
                                <span>{isRangeExpanded ? 'بستن' : 'انتخاب قیمت'}</span>
                              </button>

                              {isRangeExpanded && (
                                <div className="p-3.5 rounded-xl bg-[#141619] border border-white/10 flex flex-col gap-3">
                                  <div className="flex items-center justify-between text-[11px] text-[#B9BFC6] tabular-nums">
                                    <span>حداقل: {formatToman(item.minPrice)}</span>
                                    <span>حداکثر: {formatToman(item.maxPrice)}</span>
                                  </div>

                                  <input
                                    type="range"
                                    min={item.minPrice}
                                    max={item.maxPrice}
                                    step={1000}
                                    value={effectivePrice}
                                    onChange={(e) =>
                                      handleRangeInputChange(
                                        item.id,
                                        e.target.value,
                                        item.minPrice!,
                                        item.maxPrice!
                                      )
                                    }
                                    className="w-full accent-[#E9D19B] cursor-pointer"
                                    aria-label={`انتخاب مبلغ برای ${item.name}`}
                                  />

                                  <div className="flex items-center gap-2">
                                    <input
                                      type="number"
                                      min={item.minPrice}
                                      max={item.maxPrice}
                                      step={1000}
                                      value={effectivePrice}
                                      onChange={(e) =>
                                        handleRangeInputChange(
                                          item.id,
                                          e.target.value,
                                          item.minPrice!,
                                          item.maxPrice!
                                        )
                                      }
                                      className="w-full h-10 px-3 rounded-lg bg-[#202327] border border-white/10 text-center text-sm font-bold text-[#E9D19B] tabular-nums focus:outline-none focus:border-[#E9D19B]"
                                      dir="ltr"
                                    />
                                  </div>

                                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                    {steps.map((st) => (
                                      <button
                                        key={st.label}
                                        type="button"
                                        onClick={() => handleSelectStep(item.id, st.val)}
                                        className={`px-2 py-1.5 rounded-lg text-[11px] border tabular-nums cursor-pointer transition-colors ${
                                          effectivePrice === st.val
                                            ? 'bg-[#E9D19B]/20 border-[#E9D19B] text-[#E9D19B] font-bold'
                                            : 'bg-[#202327] border-white/10 text-[#d0c5b5] hover:border-[#E9D19B]/40'
                                        }`}
                                      >
                                        {st.label}: {st.val.toLocaleString('fa-IR')}
                                      </button>
                                    ))}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleConfirmRangePrice(item.id)}
                                    className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                                      isRangeConfirmed
                                        ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300'
                                        : 'bg-[#E9D19B] text-[#261a00] hover:brightness-105'
                                    }`}
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>
                                      {isRangeConfirmed ? 'این قیمت تأیید شد' : 'تأیید این قیمت'}
                                    </span>
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Card Action Buttons */}
                        <div className="flex flex-col gap-2 pt-2">
                          <div className="flex items-center gap-2">
                            {inCart ? (
                              <button
                                type="button"
                                onClick={() => onRemoveFromCart(item.id)}
                                className="flex-1 h-11 px-3 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-red-500/20 hover:border-red-400/50 hover:text-red-200 transition-colors"
                              >
                                <Check className="w-4 h-4" />
                                <span>در سبد (کلیک برای لغو)</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSurgingId(item.id);
                                  setTimeout(() => setSurgingId(null), 580);
                                  if (item.isRange && !isRangeExpanded && !isRangeConfirmed) {
                                    setExpandedRangeIds((prev) => ({ ...prev, [item.id]: true }));
                                    return;
                                  }
                                  handleAddItem(cat, item);
                                }}
                                className={`neon-orbit-btn ${
                                  surgingId === item.id ? 'surging' : ''
                                } flex-1 h-11 px-3 rounded-xl text-[#261a00] text-xs lg:text-sm font-bold flex items-center justify-center gap-1.5 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer`}
                              >
                                <span className="neon-surge-wave" aria-hidden="true" />
                                <Plus className="w-4 h-4 relative z-10" />
                                <span className="relative z-10">
                                  {item.isRange && !isRangeExpanded && !isRangeConfirmed
                                    ? 'انتخاب قیمت و افزودن'
                                    : 'افزودن به سبد'}
                                </span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                setModalItem({
                                  categoryTitle: cat.title,
                                  item,
                                  effectivePrice,
                                  selectedOptionLabel: item.options
                                    ? (
                                        item.options.find(
                                          (o) =>
                                            o.id ===
                                            (selectedOptions[item.id] || item.options![0].id)
                                        ) || item.options[0]
                                      ).label
                                    : undefined,
                                })
                              }
                              className="h-11 px-3.5 rounded-xl bg-[#16181a] border border-white/10 text-[#d0c5b5] hover:border-[#E9D19B]/50 hover:text-[#E9D19B] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
                            >
                              <Info className="w-4 h-4" />
                              <span>توضیحات</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Rahnext Transfer Note right below Services Catalog (from htmlu1 & htmlu2) */}
        <div className="mt-10 rounded-2xl bg-[#1a1c1e] border border-[#d2b477]/30 p-5 lg:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h3 className="text-base lg:text-lg font-bold text-[#E9D19B]">
              نیاز به مشاوره تحصیلی، انتخاب رشته یا برنامه‌ریزی درسی دارید؟
            </h3>
            <p className="text-sm text-[#d0c5b5]">
              کلیه امور مشاوره تحصیلی و برنامه‌ریزی فردی و کنکور به سامانه تخصصی و مکمل «راه‌نکست» (Rahnext) منتقل شده است.
            </p>
          </div>
          <a
            href={RAHNEXT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-5 rounded-xl bg-[#202327] border border-[#E9D19B]/50 text-[#E9D19B] hover:bg-[#E9D19B] hover:text-[#261a00] text-sm font-bold whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors"
          >
            <span>ورود به راه‌نکست</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Service Details Modal */}
      {modalItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalItem(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-service-title"
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#1e2022] border border-[#E9D19B]/40 p-6 lg:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <p className="text-xs font-semibold text-[#E9D19B] mb-1">
                  {modalItem.categoryTitle}
                </p>
                <h3 id="modal-service-title" className="text-xl lg:text-2xl font-bold text-white">
                  {modalItem.item.details.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                aria-label="بستن پنجره"
                className="w-9 h-9 rounded-lg bg-[#282a2c] text-[#d0c5b5] hover:text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-5 py-5 text-sm lg:text-base leading-relaxed">
              <div className="rounded-xl bg-[#16181a] border border-white/5 p-4">
                <h4 className="text-sm font-bold text-[#E9D19B] mb-2">توضیحات خدمات:</h4>
                <p className="text-[#e2e2e5]">{modalItem.item.details.description}</p>
              </div>

              <div className="rounded-xl bg-[#16181a] border border-white/5 p-4">
                <h4 className="text-sm font-bold text-[#E9D19B] mb-2">رویکرد تخصصی و روش اجرا:</h4>
                <ul className="space-y-2 text-[#d0c5b5]">
                  {modalItem.item.details.approach.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#E9D19B] font-bold mt-0.5">•</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#16181a] border border-white/5 p-4">
                <h4 className="text-sm font-bold text-[#E9D19B] mb-2">توضیحات تکمیلی:</h4>
                <p className="text-[#d0c5b5]">{modalItem.item.details.notes}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="tabular-nums">
                <span className="text-xs text-[#B9BFC6] block">مبلغ فعلی انتخابی:</span>
                <span className="text-lg font-extrabold text-[#E9D19B]">
                  {formatToman(modalItem.effectivePrice)}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                {cart.some((c) => c.id === modalItem.item.id) ? (
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveFromCart(modalItem.item.id);
                      setModalItem(null);
                    }}
                    className="h-11 px-5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 text-sm font-bold cursor-pointer"
                  >
                    حذف از سبد
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const cat = SERVICE_CATEGORIES.find(
                        (c) => c.title === modalItem.categoryTitle
                      )!;
                      handleAddItem(cat, modalItem.item);
                      setModalItem(null);
                    }}
                    className="h-11 px-5 rounded-xl bg-gradient-to-l from-[#E9D19B] via-[#d2b477] to-[#94743E] text-[#261a00] text-sm font-bold cursor-pointer"
                  >
                    افزودن به سبد سفارش
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  className="h-11 px-4 rounded-xl bg-[#282a2c] text-[#e2e2e5] text-sm font-semibold cursor-pointer"
                >
                  بستن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
