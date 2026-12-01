import React, { useMemo, useState } from 'react';
import {
  User,
  Copy,
  Download,
  Check,
  Trash2,
  ShoppingBag,
  FileText,
  Send,
  History,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Save,
  Headset,
} from 'lucide-react';
import { RAHNEXT_URL } from '../data/zarinxamData';
import { CartItem, SubmittedOrder, UserProfile } from '../types';
import {
  buildInvoiceText,
  buildProfileText,
  copyTextToClipboard,
  downloadTextFile,
  EDUCATION_LEVEL_LABELS,
  formatToman,
} from '../utils/formatters';

interface ProfileAndOrderHubProps {
  profile: UserProfile;
  onSaveProfile: (next: UserProfile) => void;
  onResetProfile: () => void;
  cart: CartItem[];
  onRemoveFromCart: (itemId: string) => void;
  onClearCart: () => void;
  orderHistory: SubmittedOrder[];
  onSubmitOrder: (order: SubmittedOrder) => void;
  onClearHistory: () => void;
}

export const ProfileAndOrderHub: React.FC<ProfileAndOrderHubProps> = ({
  profile,
  onSaveProfile,
  onResetProfile,
  cart,
  onRemoveFromCart,
  onClearCart,
  orderHistory,
  onSubmitOrder,
  onClearHistory,
}) => {
  const [draftProfile, setDraftProfile] = useState<UserProfile>(profile);
  const [orderNotes, setOrderNotes] = useState('');
  const [profileSavedToast, setProfileSavedToast] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<SubmittedOrder | null>(null);
  const [finalizeSurging, setFinalizeSurging] = useState(false);
  const [previewTrackingCode] = useState<string>(
    () => `ZX-${Math.floor(1000 + Math.random() * 9000)}`
  );

  // Keep draft synchronized when external profile resets
  React.useEffect(() => {
    setDraftProfile(profile);
  }, [profile]);

  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.price, 0),
    [cart]
  );

  const totalSavings = useMemo(
    () =>
      cart.reduce((sum, item) => {
        if (item.originalPrice && item.originalPrice > item.price) {
          return sum + (item.originalPrice - item.price);
        }
        return sum;
      }, 0),
    [cart]
  );

  const profileCompleteness = useMemo(() => {
    const fields = [
      draftProfile.fullName,
      draftProfile.phone,
      draftProfile.messengerId,
      draftProfile.educationLevel,
      draftProfile.major,
      draftProfile.city,
    ];
    const filled = fields.filter((v) => v && v.trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  }, [draftProfile]);

  const liveInvoiceText = useMemo(
    () =>
      buildInvoiceText({
        trackingCode: lastSubmitted ? lastSubmitted.trackingCode : previewTrackingCode,
        profile: draftProfile,
        items: cart,
        orderNotes,
        totalPrice,
        totalSavings,
      }),
    [lastSubmitted, previewTrackingCode, draftProfile, cart, orderNotes, totalPrice, totalSavings]
  );

  const triggerCopied = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedTarget(key);
      setTimeout(() => setCopiedTarget(null), 2400);
    }
  };

  const handleSaveDraftProfile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const updated: UserProfile = {
      ...draftProfile,
      updatedAt: new Date().toLocaleString('fa-IR'),
    };
    onSaveProfile(updated);
    setProfileSavedToast(true);
    setFormError(null);
    setTimeout(() => setProfileSavedToast(false), 2600);
  };

  const handleFieldChange = (field: keyof UserProfile, value: string) => {
    const next = { ...draftProfile, [field]: value };
    setDraftProfile(next);
    // Persist smoothly to localStorage on every edit so nothing is ever lost
    onSaveProfile({ ...next, updatedAt: new Date().toLocaleString('fa-IR') });
    if (formError) setFormError(null);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftProfile.fullName.trim()) {
      setFormError('لطفاً نام و نام خانوادگی خود را در بخش پروفایل شخصی وارد کنید.');
      return;
    }
    if (!draftProfile.phone.trim() || draftProfile.phone.trim().length < 8) {
      setFormError('لطفاً شماره تماس معتبر خود را برای پیگیری پشتیبانی وارد کنید.');
      return;
    }

    const savedProfile: UserProfile = {
      ...draftProfile,
      updatedAt: new Date().toLocaleString('fa-IR'),
    };
    onSaveProfile(savedProfile);

    const trackingCode = `ZX-${Math.floor(10000 + Math.random() * 89999)}`;
    const invoiceText = buildInvoiceText({
      trackingCode,
      profile: savedProfile,
      items: cart,
      orderNotes,
      totalPrice,
      totalSavings,
    });

    const newOrder: SubmittedOrder = {
      trackingCode,
      createdAt: new Date().toLocaleString('fa-IR'),
      profile: savedProfile,
      items: [...cart],
      totalPrice,
      totalSavings,
      orderNotes,
      invoiceText,
    };

    onSubmitOrder(newOrder);
    setLastSubmitted(newOrder);
    setFormError(null);
  };

  return (
    <section id="profile-order" className="w-full py-12 lg:py-16 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 md:px-10 flex flex-col gap-10">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#E9D19B] tracking-wide mb-1">
              پروفایل شخصی، سبد سفارش و صدور فاکتور
            </p>
            <h2 className="text-2xl lg:text-4xl font-extrabold text-white">
              ثبت مشخصات و فاکتور آماده ارسال
            </h2>
            <p className="text-sm lg:text-base text-[#d0c5b5] mt-2 max-w-2xl">
              مشخصات خود را یک‌بار ثبت کنید تا به‌صورت خودکار در حافظه مرورگر (LocalStorage) ذخیره شود؛ سپس فاکتور سفارش و مشخصات خود را برای ارسال به پشتیبانی، تلگرام یا روبیکا کپی یا دانلود کنید.
            </p>
          </div>
          <div className="text-xs text-[#B9BFC6] tabular-nums shrink-0">
            تکمیل پروفایل:{' '}
            <strong className="text-[#E9D19B]">
              {profileCompleteness.toLocaleString('fa-IR')}٪
            </strong>
          </div>
        </div>

        {/* 2-Column Hub: Profile + Cart/Invoice */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Column 1: Personal Profile (LocalStorage) */}
          <div className="lg:col-span-5 rounded-2xl bg-[#202327] border border-white/10 p-5 lg:p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E9D19B]/15 text-[#E9D19B] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">پروفایل شخصی شما</h3>
                  <p className="text-xs text-[#B9BFC6]">ذخیره خودکار در حافظه دستگاه</p>
                </div>
              </div>
              {draftProfile.updatedAt && (
                <span className="text-[11px] text-[#E9D19B]">ذخیره‌شده</span>
              )}
            </div>

            <form onSubmit={handleSaveDraftProfile} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-fullname" className="text-xs font-medium text-[#d0c5b5]">
                  نام و نام خانوادگی <span className="text-[#ff8b7b]">*</span>
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  value={draftProfile.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder="مثال: علیرضا محمدی"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#121416] border border-white/10 text-sm text-white placeholder:text-[#B9BFC6]/40 focus:outline-none focus:border-[#E9D19B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-phone" className="text-xs font-medium text-[#d0c5b5]">
                    شماره تماس همراه <span className="text-[#ff8b7b]">*</span>
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    dir="ltr"
                    value={draftProfile.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="0912..."
                    className="w-full h-11 px-3.5 rounded-xl bg-[#121416] border border-white/10 text-sm text-white text-left placeholder:text-[#B9BFC6]/40 focus:outline-none focus:border-[#E9D19B] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-messenger" className="text-xs font-medium text-[#d0c5b5]">
                    آیدی تلگرام / روبیکا / ایمیل
                  </label>
                  <input
                    id="profile-messenger"
                    type="text"
                    dir="ltr"
                    value={draftProfile.messengerId}
                    onChange={(e) => handleFieldChange('messengerId', e.target.value)}
                    placeholder="@username"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#121416] border border-white/10 text-sm text-white text-left placeholder:text-[#B9BFC6]/40 focus:outline-none focus:border-[#E9D19B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-level" className="text-xs font-medium text-[#d0c5b5]">
                    مقطع تحصیلی
                  </label>
                  <select
                    id="profile-level"
                    value={draftProfile.educationLevel}
                    onChange={(e) => handleFieldChange('educationLevel', e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#121416] border border-white/10 text-sm text-white focus:outline-none focus:border-[#E9D19B]"
                  >
                    {Object.entries(EDUCATION_LEVEL_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-major" className="text-xs font-medium text-[#d0c5b5]">
                    رشته / گرایش تحصیلی
                  </label>
                  <input
                    id="profile-major"
                    type="text"
                    value={draftProfile.major}
                    onChange={(e) => handleFieldChange('major', e.target.value)}
                    placeholder="مثال: تجربی، مهندسی برق، حقوق"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#121416] border border-white/10 text-sm text-white placeholder:text-[#B9BFC6]/40 focus:outline-none focus:border-[#E9D19B]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-city" className="text-xs font-medium text-[#d0c5b5]">
                  شهر / استان
                </label>
                <input
                  id="profile-city"
                  type="text"
                  value={draftProfile.city}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  placeholder="مثال: تهران"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#121416] border border-white/10 text-sm text-white placeholder:text-[#B9BFC6]/40 focus:outline-none focus:border-[#E9D19B]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-notes" className="text-xs font-medium text-[#d0c5b5]">
                  یادداشت ثابت یا شرایط ویژه پروفایل
                </label>
                <textarea
                  id="profile-notes"
                  rows={2}
                  value={draftProfile.bioNotes}
                  onChange={(e) => handleFieldChange('bioNotes', e.target.value)}
                  placeholder="مثلاً هدف معدل، نام دانشگاه یا ساعات مناسب تماس..."
                  className="w-full p-3 rounded-xl bg-[#121416] border border-white/10 text-sm text-white placeholder:text-[#B9BFC6]/40 focus:outline-none focus:border-[#E9D19B] resize-none"
                />
              </div>

              {/* Profile Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-[#E9D19B] text-[#261a00] text-xs font-bold flex items-center justify-center gap-1.5 hover:brightness-105 cursor-pointer transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>ذخیره پروفایل</span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerCopied('profile', buildProfileText(draftProfile))}
                  className="h-11 px-4 rounded-xl bg-[#16181a] border border-[#E9D19B]/40 text-[#E9D19B] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#E9D19B]/10 cursor-pointer transition-colors"
                >
                  {copiedTarget === 'profile' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>مشخصات کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>کپی مشخصات</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      `zarinxam-profile-${draftProfile.fullName || 'user'}.txt`,
                      buildProfileText(draftProfile)
                    )
                  }
                  className="h-11 px-4 rounded-xl bg-[#16181a] border border-white/10 text-[#e2e2e5] text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-[#E9D19B]/40 cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>دانلود مشخصات (.txt)</span>
                </button>

                <button
                  type="button"
                  onClick={onResetProfile}
                  className="h-11 px-4 rounded-xl bg-[#16181a] border border-white/10 text-[#B9BFC6] text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-red-400/40 hover:text-red-300 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>پاک کردن فرم</span>
                </button>
              </div>

              {profileSavedToast && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>مشخصات پروفایل با موفقیت در حافظه دستگاه ذخیره شد.</span>
                </div>
              )}
            </form>
          </div>

          {/* Column 2: Cart, Live Invoice & Direct Submission */}
          <div id="cart-invoice" className="lg:col-span-7 flex flex-col gap-6 scroll-mt-24">
            {/* Cart Card */}
            <div className="rounded-2xl bg-[#202327] border border-[#E9D19B]/35 p-5 lg:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E9D19B]/15 text-[#E9D19B] flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">سبد سفارش و فاکتور خدمات</h3>
                    <p className="text-xs text-[#B9BFC6] tabular-nums">
                      {cart.length > 0
                        ? `${cart.length.toLocaleString('fa-IR')} خدمت در سبد انتخاب شده است`
                        : 'هنوز خدمتی به سبد سفارش اضافه نکرده‌اید'}
                    </p>
                  </div>
                </div>

                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs text-[#B9BFC6] hover:text-red-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>خالی کردن سبد</span>
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="py-8 text-center rounded-xl bg-[#16181a] border border-white/5 px-4">
                  <p className="text-sm text-[#d0c5b5]">
                    هنوز خدمتی به سبد سفارش اضافه نکرده‌اید. از کاتالوگ خدمات بالا موارد مورد نیاز خود را اضافه کنید تا فاکتور اختصاصی برایتان آماده شود.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pl-1">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-[#16181a] border border-white/10 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-[11px] text-[#E9D19B] font-medium">
                          {item.categoryTitle}
                        </span>
                        <span className="text-sm font-bold text-white truncate">
                          {item.name}
                          {item.selectedOptionLabel ? ` (${item.selectedOptionLabel})` : ''}
                        </span>
                        {item.discountPercent && item.originalPrice && (
                          <span className="text-[11px] text-emerald-300 tabular-nums">
                            {item.discountPercent.toLocaleString('fa-IR')}٪ تخفیف ویژه — قیمت اصلی:{' '}
                            <span className="line-through opacity-75">
                              {formatToman(item.originalPrice)}
                            </span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-extrabold text-[#E9D19B] tabular-nums">
                          {formatToman(item.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveFromCart(item.id)}
                          aria-label={`حذف ${item.name}`}
                          className="w-8 h-8 rounded-lg bg-red-500/15 text-red-300 hover:bg-red-500/25 flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals Row */}
              <div className="rounded-xl bg-[#141619] border border-white/10 p-4 flex flex-col gap-2 tabular-nums">
                {totalSavings > 0 && (
                  <div className="flex items-center justify-between text-xs text-emerald-300">
                    <span>مجموع سود شما از تخفیف‌ها:</span>
                    <span className="font-bold">{formatToman(totalSavings)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#d0c5b5]">مجموع کل سفارش:</span>
                  <span className="text-xl lg:text-2xl font-black text-[#E9D19B]">
                    {formatToman(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Order & Invoice Export Card */}
            <form
              onSubmit={handleFinalSubmit}
              className="rounded-2xl bg-[#202327] border border-white/10 p-5 lg:p-6 flex flex-col gap-4"
            >
              {/* Rahnext notice (from htmlu1 & htmlu2) */}
              <div className="rounded-xl bg-[#E9D19B]/10 border border-[#E9D19B]/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#E9D19B] leading-relaxed">
                  متقاضیان خدمات مشاوره تحصیلی و برنامه‌ریزی: لطفاً مستقیماً به سامانه مکمل «راه‌نکست» مراجعه فرمایید.
                </p>
                <a
                  href={RAHNEXT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#E9D19B] text-[#261a00] text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1 self-start sm:self-center"
                >
                  <span>سامانه راه‌نکست</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E9D19B]/15 text-[#E9D19B] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    صدور فاکتور و ارسال به پشتیبانی / تلگرام / روبیکا
                  </h3>
                  <p className="text-xs text-[#B9BFC6]">
                    فاکتور زیر به‌صورت خودکار از مشخصات پروفایل و سبد سفارش شما ساخته می‌شود.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="order-extra-notes" className="text-xs font-medium text-[#d0c5b5]">
                  توضیحات تکمیلی سفارش یا مهلت تحویل (اختیاری)
                </label>
                <textarea
                  id="order-extra-notes"
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="نام درس، تاریخ امتحان، مهلت تحویل پروژه یا توضیحات خاص خود را بنویسید..."
                  className="w-full p-3 rounded-xl bg-[#121416] border border-white/10 text-sm text-white placeholder:text-[#B9BFC6]/40 focus:outline-none focus:border-[#E9D19B] resize-none"
                />
              </div>

              {/* Live Formatted Invoice Preview */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-[#d0c5b5]">
                  <span>پیش‌نمایش متن فاکتور و مشخصات:</span>
                  <span className="text-[#E9D19B] font-mono tabular-nums">
                    {lastSubmitted ? lastSubmitted.trackingCode : previewTrackingCode}
                  </span>
                </div>
                <pre
                  dir="rtl"
                  className="w-full max-h-56 overflow-y-auto p-4 rounded-xl bg-[#121416] border border-white/10 text-xs text-[#d0c5b5] leading-relaxed whitespace-pre-wrap font-sans"
                >
                  {liveInvoiceText}
                </pre>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Export & Submit Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => triggerCopied('invoice', liveInvoiceText)}
                  className="h-12 px-4 rounded-xl bg-[#16181a] border border-[#E9D19B]/50 text-[#E9D19B] text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#E9D19B]/10 cursor-pointer transition-colors"
                >
                  {copiedTarget === 'invoice' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>فاکتور و مشخصات کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>کپی فاکتور و مشخصات</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      `zarinxam-invoice-${
                        lastSubmitted ? lastSubmitted.trackingCode : previewTrackingCode
                      }.txt`,
                      liveInvoiceText
                    )
                  }
                  className="h-12 px-4 rounded-xl bg-[#16181a] border border-white/15 text-white text-sm font-bold flex items-center justify-center gap-2 hover:border-[#E9D19B]/50 cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>دانلود فاکتور (.txt)</span>
                </button>
              </div>

              <button
                type="submit"
                onClick={() => {
                  setFinalizeSurging(true);
                  setTimeout(() => setFinalizeSurging(false), 580);
                }}
                className={`neon-orbit-btn ${
                  finalizeSurging ? 'surging' : ''
                } w-full h-12 px-6 rounded-xl text-[#261a00] text-sm lg:text-base font-extrabold flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer`}
              >
                <span className="neon-surge-wave" aria-hidden="true" />
                <Send className="w-4 h-4 relative z-10" />
                <span className="relative z-10">ثبت نهایی سفارش و ذخیره فاکتور در سامانه</span>
              </button>

              {lastSubmitted && (
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>
                      سفارش شما با کد رهگیری {lastSubmitted.trackingCode} با موفقیت ثبت شد.
                    </span>
                  </div>
                  <p className="text-xs text-[#e2e2e5] leading-relaxed">
                    فاکتور شما آماده است! متن فاکتور را کپی یا دانلود کنید و برای یکی از اپراتورهای پشتیبانی زرین‌اکزم ارسال نمایید:
                  </p>

                  {/* Support Operators displayed immediately after invoice submission */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div className="rounded-xl bg-[#121416]/90 border border-[#E9D19B]/35 p-3 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#E9D19B]">
                          اپراتور تلگرام زرین‌اکزم
                        </span>
                        <span className="text-xs font-mono text-white" dir="ltr">
                          @Zarinxam_rahnext
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => triggerCopied('tg-post', '@Zarinxam_rahnext')}
                          className="flex-1 h-9 px-2.5 rounded-lg bg-[#202327] border border-white/10 text-[11px] font-semibold text-[#d0c5b5] hover:text-[#E9D19B] flex items-center justify-center gap-1 cursor-pointer"
                        >
                          {copiedTarget === 'tg-post' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>آیدی کپی شد</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>کپی آیدی</span>
                            </>
                          )}
                        </button>
                        <a
                          href="https://t.me/Zarinxam_rahnext"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 h-9 px-2.5 rounded-lg bg-[#E9D19B] text-[#261a00] text-[11px] font-bold flex items-center justify-center gap-1 hover:brightness-105"
                        >
                          <span>ارسال به تلگرام</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#121416]/90 border border-[#E9D19B]/35 p-3 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#E9D19B]">
                          اپراتور روبیکا زرین‌اکزم
                        </span>
                        <span className="text-xs font-mono text-white" dir="ltr">
                          @Support_Rahnext_Admin
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => triggerCopied('rb-post', '@Support_Rahnext_Admin')}
                          className="flex-1 h-9 px-2.5 rounded-lg bg-[#202327] border border-white/10 text-[11px] font-semibold text-[#d0c5b5] hover:text-[#E9D19B] flex items-center justify-center gap-1 cursor-pointer"
                        >
                          {copiedTarget === 'rb-post' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>آیدی کپی شد</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>کپی آیدی</span>
                            </>
                          )}
                        </button>
                        <a
                          href="https://rubika.ir/Support_Rahnext_Admin"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 h-9 px-2.5 rounded-lg bg-[#E9D19B] text-[#261a00] text-[11px] font-bold flex items-center justify-center gap-1 hover:brightness-105"
                        >
                          <span>ارسال به روبیکا</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>

            {/* Saved Orders History in LocalStorage */}
            {orderHistory.length > 0 && (
              <div className="rounded-2xl bg-[#1a1c1e] border border-white/10 p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <History className="w-4 h-4 text-[#E9D19B]" />
                    <span>سوابق فاکتورهای ثبت‌شده شما ({orderHistory.length.toLocaleString('fa-IR')})</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="text-xs text-[#B9BFC6] hover:text-red-300 cursor-pointer"
                  >
                    پاک کردن تاریخچه
                  </button>
                </div>

                <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto">
                  {orderHistory.map((ord) => (
                    <div
                      key={ord.trackingCode}
                      className="rounded-xl bg-[#202327] border border-white/5 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-[#E9D19B] font-mono">
                            {ord.trackingCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B9BFC6]">{ord.createdAt}</span>
                        </div>
                        <span className="text-xs text-[#e2e2e5] tabular-nums">
                          {ord.items.length.toLocaleString('fa-IR')} خدمت — مجموع:{' '}
                          {formatToman(ord.totalPrice)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => triggerCopied(ord.trackingCode, ord.invoiceText)}
                          className="px-3 py-1.5 rounded-lg bg-[#141619] border border-white/10 text-[11px] font-semibold text-[#E9D19B] hover:border-[#E9D19B]/50 cursor-pointer flex items-center gap-1"
                        >
                          {copiedTarget === ord.trackingCode ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>کپی شد</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>کپی</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            downloadTextFile(
                              `zarinxam-invoice-${ord.trackingCode}.txt`,
                              ord.invoiceText
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#141619] border border-white/10 text-[11px] font-semibold text-white hover:border-[#E9D19B]/50 cursor-pointer flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>دانلود</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Zarinxam Support Operators Section */}
        <div
          id="support-operators"
          className="rounded-2xl bg-[#202327] border border-[#E9D19B]/30 p-6 lg:p-8 flex flex-col gap-5 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#E9D19B]/15 text-[#E9D19B] flex items-center justify-center shrink-0">
                <Headset className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white">
                  اپراتورهای پشتیبانی زرین‌اکزم
                </h3>
                <p className="text-xs lg:text-sm text-[#d0c5b5]">
                  جهت ارسال فاکتور ثبت‌شده، هماهنگی خدمات و مشاوره پیش از خرید با اپراتورهای رسمی زرین‌اکزم در ارتباط باشید.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#E9D19B]">پاسخ‌گویی سریع و مستقیم</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Telegram Operator */}
            <div className="rounded-xl bg-[#16181a] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#E9D19B]">
                  اپراتور تلگرام زرین‌اکزم
                </span>
                <span className="text-base font-bold text-white font-mono" dir="ltr">
                  @Zarinxam_rahnext
                </span>
                <span className="text-xs text-[#B9BFC6]">
                  ارسال فاکتور و پیگیری فوری سفارشات در تلگرام
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => triggerCopied('op-tg', '@Zarinxam_rahnext')}
                  className="h-10 px-3.5 rounded-xl bg-[#202327] border border-white/10 text-xs font-semibold text-[#d0c5b5] hover:border-[#E9D19B]/50 hover:text-[#E9D19B] flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedTarget === 'op-tg' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>کپی آیدی</span>
                    </>
                  )}
                </button>
                <a
                  href="https://t.me/Zarinxam_rahnext"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 rounded-xl bg-gradient-to-l from-[#E9D19B] via-[#d2b477] to-[#94743E] text-[#261a00] text-xs font-extrabold flex items-center gap-1.5 hover:brightness-105"
                >
                  <span>پیام در تلگرام</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Rubika Operator */}
            <div className="rounded-xl bg-[#16181a] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#E9D19B]">
                  اپراتور روبیکا زرین‌اکزم
                </span>
                <span className="text-base font-bold text-white font-mono" dir="ltr">
                  @Support_Rahnext_Admin
                </span>
                <span className="text-xs text-[#B9BFC6]">
                  پشتیبانی مستقیم و دریافت فاکتور سفارش در روبیکا
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => triggerCopied('op-rb', '@Support_Rahnext_Admin')}
                  className="h-10 px-3.5 rounded-xl bg-[#202327] border border-white/10 text-xs font-semibold text-[#d0c5b5] hover:border-[#E9D19B]/50 hover:text-[#E9D19B] flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedTarget === 'op-rb' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>کپی آیدی</span>
                    </>
                  )}
                </button>
                <a
                  href="https://rubika.ir/Support_Rahnext_Admin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 rounded-xl bg-gradient-to-l from-[#E9D19B] via-[#d2b477] to-[#94743E] text-[#261a00] text-xs font-extrabold flex items-center gap-1.5 hover:brightness-105"
                >
                  <span>پیام در روبیکا</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
