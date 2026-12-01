import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  ArrowDown,
  Sparkles,
  BookOpen,
  Compass,
  Clock,
  Layers,
  Award,
} from 'lucide-react';
import { HeaderNav } from './components/HeaderNav';
import { GoldenTriangleSvg } from './components/GoldenTriangleSvg';
import { ServiceCatalog } from './components/ServiceCatalog';
import { TeamShowcase } from './components/TeamShowcase';
import { ProfileAndOrderHub } from './components/ProfileAndOrderHub';
import { ClickEffectsLayer } from './components/ClickEffectsLayer';
import { ZarinoChatbot } from './components/ZarinoChatbot';
import {
  BRAND_IMAGES,
  DISTINCTION_PILLARS,
  OFFERED_DOMAINS_SUMMARY,
  RAHNEXT_URL,
  REAL_CONCERNS,
  SMART_SELECTION_STEPS,
} from './data/zarinxamData';
import { CartItem, SubmittedOrder, UserProfile } from './types';

const STORAGE_KEYS = {
  profile: 'zarinxam_profile_v1',
  cart: 'zarinxam_cart_v1',
  selectedPrices: 'zarinxam_selected_prices_v1',
  orderHistory: 'zarinxam_order_history_v1',
};

const EMPTY_PROFILE: UserProfile = {
  fullName: '',
  phone: '',
  messengerId: '',
  educationLevel: 'konkur',
  major: '',
  city: '',
  bioNotes: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage<UserProfile>(STORAGE_KEYS.profile, EMPTY_PROFILE)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [selectedPrices, setSelectedPrices] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(STORAGE_KEYS.selectedPrices, {})
  );
  const [orderHistory, setOrderHistory] = useState<SubmittedOrder[]>(() =>
    readStorage<SubmittedOrder[]>(STORAGE_KEYS.orderHistory, [])
  );
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [activeCategoryKey, setActiveCategoryKey] = useState<string>('all');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [brandAvatarFailed, setBrandAvatarFailed] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.selectedPrices, JSON.stringify(selectedPrices));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedPrices]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orderHistory, JSON.stringify(orderHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [orderHistory]);

  const handleNavigate = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToServiceCategory = (categoryKey: string) => {
    setActiveCategoryKey(categoryKey);
    setActiveSection('services');
    setTimeout(() => {
      const catEl = document.getElementById(`service-cat-${categoryKey}`);
      const fallbackEl = document.getElementById('services');
      (catEl || fallbackEl)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => {
      if (prev.some((p) => p.id === item.id)) return prev;
      return [...prev, item];
    });
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleUpdateSelectedPrice = (itemId: string, price: number) => {
    setSelectedPrices((prev) => ({ ...prev, [itemId]: price }));
    setCart((prev) =>
      prev.map((c) => (c.id === itemId && c.isRangeItem ? { ...c, price } : c))
    );
  };

  const handleSubmitOrder = (order: SubmittedOrder) => {
    setOrderHistory((prev) => [order, ...prev]);
  };

  return (
    <div className="relative min-h-screen flex flex-col text-[#e2e2e5] pb-20 lg:pb-0">
      {/* Site-wide Animated Gradient & Subtle Twinkling Light Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none ambient-site-bg" aria-hidden="true">
        <div
          className="ambient-blob-a absolute -top-24 -right-24 w-[560px] h-[560px] rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(233,209,155,0.11) 0%, transparent 70%)',
          }}
        />
        <div
          className="ambient-blob-b absolute -bottom-32 -left-24 w-[600px] h-[600px] rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(210,180,119,0.10) 0%, transparent 70%)',
          }}
        />
        <div
          className="ambient-twinkle absolute top-1/4 left-1/4 w-[340px] h-[340px] rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(255,240,179,0.09) 0%, transparent 70%)',
          }}
        />
        <div
          className="ambient-twinkle absolute bottom-1/4 right-1/3 w-[300px] h-[300px] rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(233,209,155,0.08) 0%, transparent 70%)',
            animationDelay: '1.1s',
          }}
        />
        <div
          className="ambient-twinkle absolute top-16 left-[12%] w-2.5 h-2.5 rounded-full bg-[#FFF2BF]/40 blur-[2px] shadow-[0_0_16px_4px_rgba(233,209,155,0.28)]"
          style={{ animationDuration: '2.3s' }}
        />
        <div
          className="ambient-twinkle absolute top-[45%] right-[8%] w-2 h-2 rounded-full bg-[#E9D19B]/35 blur-[1px] shadow-[0_0_14px_4px_rgba(233,209,155,0.24)]"
          style={{ animationDelay: '0.7s', animationDuration: '2.7s' }}
        />
        <div
          className="ambient-twinkle absolute bottom-[22%] left-[18%] w-2 h-2 rounded-full bg-[#FFF2BF]/35 blur-[1px] shadow-[0_0_14px_4px_rgba(255,240,179,0.24)]"
          style={{ animationDelay: '1.4s', animationDuration: '2.5s' }}
        />
      </div>

      {/* Global Click Ripple & Spark Animation */}
      <ClickEffectsLayer />
      <HeaderNav
        cartCount={cart.length}
        hasProfile={Boolean(profile.fullName.trim() || profile.phone.trim())}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main className="flex-1 pt-16 lg:pt-20">
        {/* 1. HERO SECTION */}
        <section id="hero" className="relative w-full overflow-hidden py-10 lg:py-20 scroll-mt-24">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Editorial Copy */}
              <div className="lg:col-span-7 flex flex-col gap-5 text-right">
                <div className="flex items-center gap-3">
                  {brandAvatarFailed ? (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#2b261c] to-[#141619] border-2 border-[#E9D19B] flex items-center justify-center text-xl font-black text-[#E9D19B] shrink-0">
                      Z
                    </div>
                  ) : (
                    <img
                      src={BRAND_IMAGES.profile}
                      alt="نشان مؤسسه زرین‌اکزم"
                      referrerPolicy="no-referrer"
                      onError={() => setBrandAvatarFailed(true)}
                      className="w-14 h-14 rounded-full object-cover border-2 border-[#E9D19B] shrink-0"
                    />
                  )}
                  <div className="text-xs text-[#d0c5b5] leading-relaxed">
                    <span className="text-[#E9D19B] font-semibold">
                      مؤسسه آموزشی ـ پژوهشی پیشرو
                    </span>
                    <span className="mx-2" aria-hidden="true">
                      ·
                    </span>
                    <span>همراه مطمئن شما از سال ۲۰۲۴</span>
                    <span className="mx-2" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#E9D19B]">ثبات قطعی قیمت</span>
                  </div>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-6xl font-black text-white leading-tight [text-wrap:balance]">
                  <span className="zarinxam-light-dance">زرین‌اکزم</span>{' '}
                  <span className="zarinxam-light-dance">| Zarinxam</span>
                </h1>

                <p className="text-lg lg:text-2xl font-bold text-[#E9D19B]">
                  فرصت درخشش طلایی تحصیلی تو — «کف قیمت، سقف موفقیت»
                </p>

                <p className="text-sm sm:text-base lg:text-lg text-[#d0c5b5] max-w-2xl leading-relaxed">
                  «زرین‌اکزم» یک مرکز آموزشی ـ پژوهشی پیشرو است که با ترکیب علمِ آموزش، تألیف جزوات تخصصی، آزمون‌یار، خدمات دانشگاهی و پشتیبانی عملی، مسیرهای تحصیلی دانش‌آموزان و دانشجویان را از «انتخاب درست» تا «نتیجهٔ طلایی» هموار می‌کند.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleNavigate('services')}
                    className="h-12 px-6 rounded-xl bg-gradient-to-l from-[#E9D19B] via-[#d2b477] to-[#94743E] text-[#261a00] text-sm lg:text-base font-extrabold flex items-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <span>مشاهده خدمات تحصیلی</span>
                    <ArrowDown className="w-4 h-4" />
                  </button>

                  <a
                    href={RAHNEXT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-12 px-5 rounded-xl bg-[#202327] border border-[#d2b477]/35 text-[#e2e2e5] hover:border-[#E9D19B] hover:text-[#E9D19B] text-sm font-semibold flex items-center gap-2 transition-colors"
                  >
                    <span>مشاوره و برنامه‌ریزی در «راه‌نکست»</span>
                    <ExternalLink className="w-4 h-4 text-[#E9D19B]" />
                  </a>
                </div>
              </div>

              {/* Study Space Showcase */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl overflow-hidden bg-[#202327] border border-white/10 p-2.5 shadow-2xl">
                  {heroImgFailed ? (
                    <div className="w-full h-72 lg:h-96 rounded-xl bg-gradient-to-br from-[#202327] via-[#1a1c1e] to-[#121416] flex flex-col items-center justify-center gap-3 p-6 text-center">
                      <Award className="w-12 h-12 text-[#E9D19B]" />
                      <p className="text-lg font-bold text-[#E9D19B]">آکادمی تخصصی زرین‌اکزم</p>
                      <p className="text-xs text-[#d0c5b5]">
                        تضمین علمی نتایج زرین و ثبات قیمت از سال ۲۰۲۴
                      </p>
                    </div>
                  ) : (
                    <img
                      src={BRAND_IMAGES.heroStudy}
                      alt="فضای مطالعاتی و پژوهشی آکادمی زرین‌اکزم"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-72 lg:h-96 object-cover rounded-xl"
                    />
                  )}
                  <div className="absolute inset-x-4 bottom-4 rounded-xl bg-[#121416]/90 backdrop-blur-md border border-[#E9D19B]/25 p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs lg:text-sm font-bold text-white">
                        تضمین ۱۰۰٪ کیفیت و کف قیمت
                      </p>
                      <p className="text-[11px] text-[#d0c5b5]">
                        ثبت پروفایل شخصی و صدور فوری فاکتور آنلاین
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#E9D19B] tabular-nums shrink-0">
                      ۲۰۲۴–۲۰۲۶
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. RAHNEXT TRANSFER BANNER (Replaces old Counseling & Planning sections per htmlu1 & htmlu2) */}
        <section id="rahnext-banner" className="w-full py-6">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="rounded-2xl bg-gradient-to-l from-[#202327] via-[#26231c] to-[#202327] border border-[#E9D19B]/40 p-6 lg:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#E9D19B]/15 text-[#E9D19B] flex items-center justify-center shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#E9D19B]">
                    سامانه تخصصی مکمل · اطلاعیه ساختار جدید
                  </span>
                  <h2 className="text-lg lg:text-2xl font-extrabold text-white">
                    انتقال خدمات مشاوره و برنامه‌ریزی به سامانه «راه‌نکست» (Rahnext)
                  </h2>
                  <p className="text-sm lg:text-base text-[#d0c5b5] max-w-3xl leading-relaxed">
                    خدمات مشاوره تحصیلی، انتخاب رشته (نهم، کنکور و مقاطع دانشگاهی) و برنامه‌ریزی درسی فردی و کنکور به سامانه مکمل و تخصصی{' '}
                    <strong className="text-[#E9D19B]">«راه‌نکست» (Rahnext)</strong> منتقل شده است. جهت دریافت پلن‌های برنامه‌ریزی، مشاوره رتبه برتر و آنالیز تحصیلی به وبگاه اختصاصی راه‌نکست مراجعه فرمایید.
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-start lg:items-end gap-2 shrink-0 w-full lg:w-auto">
                <a
                  href={RAHNEXT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full lg:w-auto h-12 px-6 rounded-xl bg-gradient-to-l from-[#E9D19B] via-[#d2b477] to-[#94743E] text-[#261a00] text-sm font-extrabold flex items-center justify-center gap-2 hover:brightness-105 transition-all"
                >
                  <span>ورود به سامانه تخصصی راه‌نکست (Rahnext)</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <span className="text-xs text-[#B9BFC6] font-mono" dir="ltr">
                  rahnext.github.io/xxx_Rahnext_xxx
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PRICE STABILITY & TRUST SECTION */}
        <section className="w-full py-6">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="rounded-2xl bg-[#1e2022] border border-white/10 p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#E9D19B]">
                  سند افتخار و تعهد ماندگار
                </span>
                <h2 className="text-xl lg:text-3xl font-extrabold text-white">
                  اعتماد شما، اعتبار ماست — ثبات قیمت از سال ۲۰۲۴ تا امروز
                </h2>
                <p className="text-sm lg:text-base text-[#d0c5b5] leading-relaxed">
                  از زمان تأسیس زرین‌اکزم در سال ۲۰۲۴ تا امروز، هیچ‌گونه افزایش قیمتی در خدمات خود نداشته‌ایم؛ این ثبات، اعتبار ما و حاصل حسن اعتماد شماست.
                </p>
              </div>

              <div className="lg:col-span-4 rounded-xl bg-[#202327] border border-[#E9D19B]/30 p-4 flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#E9D19B]/15 text-[#E9D19B] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#E9D19B]">تضمین ۱۰۰٪ کف قیمت در کشور</p>
                  <p className="text-xs text-[#d0c5b5] mt-1 leading-relaxed">
                    در صورت یافتن خدمات مشابه با قیمت کمتر و مستندات معتبر، کل وجه بدون قید و شرط عودت داده می‌شود.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. ABOUT ZARINXAM & REAL ACADEMIC CONCERNS */}
        <section id="about" className="w-full py-12 lg:py-16 scroll-mt-24">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Full Text from htmlZ */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <p className="text-xs font-semibold text-[#E9D19B]">رویکرد واقع‌بینانه آموزشی</p>
                <h2 className="text-2xl lg:text-4xl font-extrabold text-white">
                  دربارهٔ زرین‌اکزم
                </h2>

                <div className="rounded-2xl bg-[#202327] border border-white/10 p-5 text-sm lg:text-base text-[#e2e2e5] leading-relaxed text-justify">
                  «زرین‌اکزم» یک مرکز آموزشی ـ مشاوره‌ای پیشرو است که با ترکیب علمِ آموزش، روش‌های مدرن پشتیبانی و تألیف تخصصی، مسیرهای تحصیلی دانش‌آموزان و دانشجویان را از «انتخاب درست» تا «نتیجهٔ طلایی» هموار می‌کند. هدف ما فراتر از انتقال مطلب صرف است: ما می‌آییم تا توان‌مندی‌ها را کشف، روشِ یادگیری را بهینه و فرصت‌های موفقیت را ماندگار کنیم — با رویکردی علمی، شفاف و متعهد.
                </div>

                <div className="rounded-xl bg-[#E9D19B]/10 border border-[#E9D19B]/30 p-4 text-sm lg:text-base font-bold text-[#E9D19B] leading-relaxed">
                  باور و عقیده ما تنها واقع بر این است: وقتی مسیر درست انتخاب شود، مقصد نیز درست و درخشانی خواهد داشت. زرین‌اکزم تضمین‌کننده مسیرها و مقاصد زرین طلایی شماست.
                </div>

                <p className="text-sm lg:text-base text-[#d0c5b5] leading-relaxed text-justify">
                  اگه بخوایم صادق باشیم، امروز درس خوندن دیگه فقط «درس خوندن» نیست. فشار امتحان‌ها، حجم منابع، سردرگمی انتخاب رشته، استرس کنکور، توقع خانواده، آیندهٔ شغلی نامعلوم… همه با هم ریختن رو سر دانش‌آموز و دانشجو. خیلی‌ها واقعاً تلاش می‌کنن، می‌خونن، کلاس می‌رن، جزوه می‌گیرن؛ اما نتیجه اون چیزی نیست که باید باشه. نه چون کم‌هوشن، نه چون تنبلن — چون مسیر درست رو کسی درست بهشون نشون نداده.
                </p>

                <p className="text-sm lg:text-base text-[#d0c5b5] leading-relaxed text-justify">
                  واقعیت اینه که تو این شرایط، تنها موندن خطرناکه. نه هر موسسه‌ای می‌فهمه دغدغهٔ واقعی چیه، نه هر مجموعه‌ای بلده «مسئلهٔ شخصیِ هر فرد» رو حل کنه. اینجاست که نیاز به یه مجموعه‌ای حس میشه که واقعاً بفهمه کجای راهی، چی می‌خوای و چطور باید برسونی به نتیجه.
                </p>

                <p className="text-sm lg:text-base font-bold text-white leading-relaxed">
                  زرین‌اکزم با درک عمیق از همین واقعیت‌ها شکل گرفته است؛ مجموعه‌ای آموزشی ـ پژوهشی با رویکرد نتیجه‌محور، که هدف آن نه فروش خدمات، بلکه ساختن مسیرهای واقعی موفقیت تحصیلی است.
                </p>
              </div>

              {/* 4 Concerns 2x2 Grid */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <p className="text-sm font-bold text-[#E9D19B]">
                  دغدغه‌های واقعی که لمس می‌کنیم و حل می‌کنیم:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
                  {REAL_CONCERNS.map((concern, index) => {
                    const Icons = [Clock, BookOpen, Compass, Layers];
                    const Icon = Icons[index % Icons.length];
                    return (
                      <div
                        key={concern.id}
                        className="rounded-xl bg-[#1a1c1e] border border-white/10 p-4 flex items-start gap-3"
                      >
                        <div className="w-9 h-9 rounded-lg bg-[#E9D19B]/15 text-[#E9D19B] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white">{concern.title}</h3>
                          <p className="text-xs text-[#B9BFC6] mt-1 leading-relaxed">
                            {concern.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. ZARINXAM DISTINCTION (3 Pillars from htmlZ) */}
        <section className="w-full py-12 lg:py-16 bg-[#1a1c1e]/50">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="mb-8">
              <p className="text-xs font-semibold text-[#E9D19B] mb-1">
                تمایز زرین‌اکزم با سایر موسسات و اشخاص ثالث
              </p>
              <h2 className="text-2xl lg:text-4xl font-extrabold text-white">
                چرا نخبگان زرین‌اکزم را انتخاب می‌کنند؟
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {DISTINCTION_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className={`rounded-2xl bg-[#202327] p-6 flex flex-col gap-3 border ${
                    pillar.highlight ? 'border-[#E9D19B]/45' : 'border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-[#d2b477] tabular-nums">
                      {pillar.number}
                    </span>
                    <span className="text-xs font-bold text-[#E9D19B]">{pillar.badge}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{pillar.title}</h3>
                  <p className="text-sm text-[#d0c5b5] leading-relaxed text-justify">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. GOLDEN TRIANGLE OF SUCCESS + OFFERED DOMAINS + PHILOSOPHY */}
        <section className="w-full py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 md:px-10 flex flex-col gap-10">
            {/* Golden Triangle Card */}
            <div className="rounded-2xl bg-[#202327] border border-white/10 p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <GoldenTriangleSvg />
              </div>

              <div className="lg:col-span-7 flex flex-col gap-4">
                <p className="text-xs font-semibold text-[#E9D19B]">مثلث موفقیت زرین‌اکزم</p>
                <h2 className="text-2xl lg:text-3xl font-extrabold text-white">
                  سه اصلی که اساس و بنیان پایه‌های سازنده مجموعه زرین‌اکزم هستند
                </h2>
                <p className="text-sm lg:text-base text-[#d0c5b5] leading-relaxed text-justify">
                  این سه اصل مثلث زرین (طلایی) تشکیل می‌دهند که هدفش چیزی جز رساندن مراجعین به نوک قله موفقیت در تحصیل نیست. این اصول شامل: فردمحوری واقعی، کیفیت ممتاز با قیمت اقتصادی، و تیم متخصص با فرآیند علمی است که در کنار هم تضمین‌کننده موفقیت تحصیلی شما هستند.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-xl bg-[#16181a] border border-white/5 p-3.5 text-xs">
                    <strong className="text-[#E9D19B] block mb-1">فردمحوری واقعی</strong>
                    <span className="text-[#d0c5b5]">طراحی اختصاصی متناسب با سطح و هدف شما</span>
                  </div>
                  <div className="rounded-xl bg-[#16181a] border border-white/5 p-3.5 text-xs">
                    <strong className="text-[#E9D19B] block mb-1">کیفیت ممتاز اقتصادی</strong>
                    <span className="text-[#d0c5b5]">دسترسی عادلانه با ضمانت عودت وجه</span>
                  </div>
                  <div className="rounded-xl bg-[#16181a] border border-white/5 p-3.5 text-xs">
                    <strong className="text-[#E9D19B] block mb-1">تیم متخصص علمی</strong>
                    <span className="text-[#d0c5b5]">پایش مستمر و خروجی قابل سنجش</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Offered Services List & Philosophy Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl bg-[#202327] border border-white/10 p-6 lg:p-8 flex flex-col gap-4">
                <h2 className="text-xl lg:text-2xl font-extrabold text-white">
                  زرین‌اکزم چه خدماتی ارائه می‌دهد؟
                </h2>
                <p className="text-sm text-[#d0c5b5]">
                  خدمات ما طیف کاملی از نیازهای آموزشی را پوشش می‌دهد، از مدرسه تا دانشگاه:
                </p>
                <ul className="flex flex-col gap-2.5">
                  {OFFERED_DOMAINS_SUMMARY.map((line, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-[#e2e2e5] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#E9D19B] shrink-0 mt-1" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-sm font-bold text-[#E9D19B] pt-2">
                  زرین‌اکزم منطبق بر راستای نیازهای حقیقی تحصیلی است.
                </p>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#202327] border border-[#E9D19B]/30 p-6 lg:p-8 flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-3">
                  <p className="text-xs font-semibold text-[#E9D19B]">رسالت و چشم‌انداز</p>
                  <h2 className="text-xl lg:text-2xl font-extrabold text-white">
                    فلسفهٔ زرین‌اکزم
                  </h2>
                  <p className="text-sm lg:text-base text-[#d0c5b5] leading-relaxed text-justify">
                    ما باور داریم موفقیت تحصیلی نباید یک امتیاز خاص برای عده‌ای محدود باشد. به همین دلیل، رسالت زرین‌اکزم گسترش جامعه‌ای آگاه، توانمند و موفق است؛ جامعه‌ای از همراهان که با کمترین هزینه، بالاترین بازده را تجربه می‌کنند.
                  </p>
                </div>

                <div className="rounded-xl bg-[#E9D19B]/10 border border-[#E9D19B]/30 p-4 text-center">
                  <p className="text-base lg:text-lg font-extrabold text-[#E9D19B]">
                    کف قیمت در زرین‌اکزم، سقف موفقیت تحصیلی برای شماست.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. SMART SELECTION GUIDE (4 STEPS) */}
        <section className="w-full py-12 bg-[#1a1c1e]/50">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="mb-8">
              <p className="text-xs font-semibold text-[#E9D19B] mb-1">نقشه راه پیش از سفارش</p>
              <h2 className="text-2xl lg:text-3xl font-extrabold text-white">
                قبل از انتخاب خدمت — چند نکته برای راهنمایی سریع
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SMART_SELECTION_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-[#202327] border border-white/10 p-5 flex flex-col gap-2"
                >
                  <span className="text-lg font-black text-[#E9D19B] tabular-nums">
                    {item.step}. {item.title}
                  </span>
                  <p className="text-xs lg:text-sm text-[#d0c5b5] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl bg-[#202327] border border-[#E9D19B]/25 p-4 text-sm text-[#e2e2e5] leading-relaxed">
              در صورتی که پیش از انتخاب، سوال یا ابهامی دارید، پیشنهاد می‌کنیم مشخصات خود را در بخش پروفایل شخصی ثبت کرده و با صدور فاکتور یا ثبت درخواست مستقیم در همین صفحه اقدام نمایید تا مناسب‌ترین مسیر متناسب با شرایط شما پیشنهاد شود.
            </div>
          </div>
        </section>

        {/* 8. FULL SERVICES CATALOG */}
        <ServiceCatalog
          cart={cart}
          selectedPrices={selectedPrices}
          activeCategoryKey={activeCategoryKey}
          onCategoryChange={setActiveCategoryKey}
          onUpdateSelectedPrice={handleUpdateSelectedPrice}
          onAddToCart={handleAddToCart}
          onRemoveFromCart={handleRemoveFromCart}
        />

        {/* 9. TEAM SHOWCASE & LIVE STATS */}
        <TeamShowcase />

        {/* 10. PERSONAL PROFILE, CART, INVOICE EXPORT & DIRECT ORDER HUB */}
        <ProfileAndOrderHub
          profile={profile}
          onSaveProfile={setProfile}
          onResetProfile={() => setProfile(EMPTY_PROFILE)}
          cart={cart}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={() => setCart([])}
          orderHistory={orderHistory}
          onSubmitOrder={handleSubmitOrder}
          onClearHistory={() => setOrderHistory([])}
        />

        {/* 11. OFFICIAL SIGN-OFF */}
        <section className="w-full py-10 bg-[#1a1c1e]/70 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-4 md:px-10 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-right">
            <div className="flex flex-col gap-1">
              <p className="text-base lg:text-lg font-extrabold text-[#E9D19B]">
                زرین‌اکزم | همراه همیشگی شما در مسیر موفقیت‌های تحصیلی
              </p>
              <p className="text-xs lg:text-sm text-[#d0c5b5]">
                اعتبار ما اعتماد شماست · امضای کار ما رضایت شماست
              </p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-[#202327] border border-[#E9D19B]/30 text-xs font-bold text-[#E9D19B]">
              طراحی سایت و مدیریت مجموعه: BABAEI
            </div>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER */}
      <footer className="w-full bg-[#0c0e10] border-t border-white/5 py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#B9BFC6]">
          <span>زرین‌اکزم | Zarinxam — مؤسسه آموزشی و پژوهشی پیشرو</span>
          <span>© کلیه حقوق برای مؤسسه زرین‌اکزم (Zarinxam) محفوظ است.</span>
        </div>
      </footer>

      {/* Bottom-Left Floating AI Assistant "Zarino" */}
      <ZarinoChatbot
        onJumpToSection={handleNavigate}
        onJumpToServiceCategory={handleJumpToServiceCategory}
      />
    </div>
  );
}
