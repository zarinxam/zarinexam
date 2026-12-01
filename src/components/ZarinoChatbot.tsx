import React, { useEffect, useRef, useState } from 'react';
import { Send, X, ArrowUpLeft, ExternalLink, Sparkles } from 'lucide-react';
import { RAHNEXT_URL } from '../data/zarinxamData';

interface ZarinoChatbotProps {
  onJumpToSection: (sectionId: string) => void;
  onJumpToServiceCategory: (categoryKey: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'zarino';
  text: string;
  shortcuts?: string[];
  isError?: boolean;
  retryQuery?: string;
}

interface ShortcutMeta {
  label: string;
  type: 'category' | 'section' | 'external';
  target: string;
}

const SHORTCUT_MAP: Record<string, ShortcutMeta> = {
  'cat:exam-aid': { label: 'بخش آزمون‌یار (۲۵٪ تخفیف)', type: 'category', target: 'exam-aid' },
  'cat:notes-authoring': { label: 'تألیف جزوات خلاصه و تخصصی', type: 'category', target: 'notes-authoring' },
  'cat:powerpoint': { label: 'طراحی پاورپوینت حرفه‌ای', type: 'category', target: 'powerpoint' },
  'cat:articles': { label: 'نگارش مقاله علمی (ISC / ISI)', type: 'category', target: 'articles' },
  'cat:thesis': { label: 'پروپوزال و پایان‌نامه', type: 'category', target: 'thesis' },
  'cat:statistics': { label: 'تحلیل آماری و داده', type: 'category', target: 'statistics' },
  'cat:projects': { label: 'پروژه‌ها و نرم‌افزارهای تخصصی', type: 'category', target: 'projects' },
  'cat:packages': { label: 'پکیج‌های آموزشی و رفع اشکال', type: 'category', target: 'packages' },
  'cat:translation': { label: 'ترجمه و ویرایش تخصصی', type: 'category', target: 'translation' },
  'cat:exam-night-vip': { label: 'بسته‌های شب امتحان و VIP', type: 'category', target: 'exam-night-vip' },
  'section:about': { label: 'بخش درباره ما و معرفی مجموعه', type: 'section', target: 'about' },
  'section:team': { label: 'مشاهده تیم اساتید زرین‌اکزم', type: 'section', target: 'team' },
  'section:profile-order': { label: 'ثبت پروفایل و صدور فاکتور', type: 'section', target: 'profile-order' },
  'link:rahnext': { label: 'ورود به سامانه راه‌نکست', type: 'external', target: RAHNEXT_URL },
};

const PRESET_QUESTIONS = [
  'امتحانم نزدیکه و استرس دارم، چطوری ۲۰ بشم؟',
  'اساتید و کارشناسای زرین‌اکزم کیان و چقدر حرفه‌ای‌اند؟',
  'برای خلاصه‌سازی کتاب و جزوه درسی چه خدمتی دارید؟',
  'پایان‌نامه یا مقاله ISI می‌خوام بنویسم، از کجا شروع کنم؟',
  'مشاوره و برنامه‌ریزی درسی و کنکور چطور انجام میشه؟',
];

const WELCOME_TEXT = `سلام من زرینو هستم دوست زرزرو تو جیگر!
هر سوالی از شیرمرغ تا جون آدمیزاد داشتی در مورد زرین اکزم و خدماتمون یا هر مسئله تحصیلی داری بگو تا دو سوته بگم چجوری نمرتو توش مثل خودت بیست کنی خوشگله!`;

// Smart static fallback used ONLY when deployed on static hosting (e.g. GitHub Pages) without a backend server
function staticZarinoRouter(query: string): { reply: string; shortcuts: string[] } {
  const q = query.toLowerCase();

  if (
    q.includes('استاد') ||
    q.includes('اساتید') ||
    q.includes('کارشناس') ||
    q.includes('مشاور') && q.includes('کی') ||
    q.includes('تیم') ||
    q.includes('اعتماد') ||
    q.includes('درباره')
  ) {
    return {
      reply:
        'ای جان به این دقتت! خیالت از بابت تیم ما تختِ تخت باشه رفیق؛ اساتید و کارشناسای زرین‌اکزم از گلچین رتبه‌برترها و فارغ‌التحصیلان دانشگاه‌های تراز اول مثل شریف، تهران، امیرکبیر و شهید بهشتی‌اند که با بیش از ۵۰ پرسنل و همراهی ۸۰۰ هزار کاربر فعال، کنار تو می‌جنگن تا ۲۰ رو بزنی تو گوش کارنامه! حتماً یه سر به بخش درباره ما و تیم اساتید بزن تا باهاشون آشنا بشی:',
      shortcuts: ['section:about', 'section:team'],
    };
  }

  if (q.includes('مشاوره') || q.includes('برنامه') || q.includes('انتخاب رشته') || q.includes('کنکور')) {
    return {
      reply:
        'به به! برای مشاوره تحصیلی، انتخاب رشته و برنامه‌ریزی دقیق، ما یه سامانه تخصصی و خفن به اسم «راه‌نکست» (Rahnext) داریم که دقیقاً مخصوص همین کاره! اگر هم پکیج آموزشی یا رفع اشکال کنکوری بخوای، توی پکیج‌های آموزشی زرین‌اکزم همه‌چیز آماده است. بزن روی دکمه‌های زیر:',
      shortcuts: ['link:rahnext', 'cat:packages'],
    };
  }

  if (q.includes('جزوه') || q.includes('کتاب') || q.includes('خلاصه') || q.includes('نکته')) {
    return {
      reply:
        'اگه حجم کتاب و جزوه داره چشماتو گرد می‌کنه، بسپارش به بخش جدید «تألیف جزوات خلاصه و تخصصی درسی»! برات از روی جزوه یا کتاب خودت یه خلاصه نموداری و مبحثی یا پکیج جامع همراه با تست و نمونه‌سوال آماده می‌کنیم که شب امتحان با یه نگاه قورتش بدی:',
      shortcuts: ['cat:notes-authoring', 'cat:exam-night-vip'],
    };
  }

  if (q.includes('آزمون') || q.includes('امتحان') || q.includes('نمره') || q.includes('تقلب') || q.includes('تک سوال')) {
    return {
      reply:
        'نگران نمره نباش جیگر! بخش «آزمون‌یار» دقیقاً برای همین روزاست — تازه الان ۲۵٪ تخفیف ویژه (و ۵۰٪ تخفیف معرفی دوستان) هم روش فعال شده! از تک‌سؤاله تا تمام آزمون با تضمین ۲۰ صددرصدی و بسته‌های شب امتحان VIP برات آماده‌ست:',
      shortcuts: ['cat:exam-aid', 'cat:exam-night-vip'],
    };
  }

  if (q.includes('مقاله') || q.includes('isi') || q.includes('isc') || q.includes('پژوهش')) {
    return {
      reply:
        'آفرین پژوهشگر! چه مقاله پژوهشی داخلی (ISC) بخوای و چه مقاله بین‌المللی ISI تا سطح Q1، کارشناسای ما از پالایش موضوع تا فرمت‌بندی ژورنال کنارتن. اگه ترجمه یا ویرایش تخصصی هم لازم داشتی، ردیفش می‌کنیم:',
      shortcuts: ['cat:articles', 'cat:translation'],
    };
  }

  if (q.includes('پایان') || q.includes('پروپوزال') || q.includes('رساله')) {
    return {
      reply:
        'پروپوزال و پایان‌نامه دیگه غول مرحله آخر نیست رفیق! از پروپوزال کامل تا پایان‌نامه کارشناسی، ارشد و رساله دکتری VIP با تحلیل آماری دقیقش کنارت هستیم تا با خیال راحت دفاع کنی:',
      shortcuts: ['cat:thesis', 'cat:statistics'],
    };
  }

  if (q.includes('آمار') || q.includes('spss') || q.includes('پایتون') || q.includes('نرم') || q.includes('پروژه') || q.includes('متلب')) {
    return {
      reply:
        'عاشق کارای فنی و محاسباتی هستم! هم توی بخش «تحلیل آماری و داده» (SPSS, R, Python, AMOS, SmartPLS) و هم توی «پروژه‌ها و نرم‌افزارهای تخصصی» (متلب، پایتون، اکسل و پروژه‌های مهندسی) با مستندسازی کامل کنارتیم:',
      shortcuts: ['cat:statistics', 'cat:projects'],
    };
  }

  if (q.includes('پاور') || q.includes('اسلاید') || q.includes('ارائه') || q.includes('سمینار')) {
    return {
      reply:
        'اگه می‌خوای سر کلاس یا دفاع پایان‌نامه با اسلایدات بدرخشی، بخش «خدمات پاورپوینت و مشابه» برات اسلایدهای گرافیکی و استاندارد کنفرانسی آماده می‌کنه که استاد کیف کنه:',
      shortcuts: ['cat:powerpoint'],
    };
  }

  if (q.includes('سفارش') || q.includes('فاکتور') || q.includes('قیمت') || q.includes('پروفایل') || q.includes('پشتیبانی')) {
    return {
      reply:
        'توی زرین‌اکزم از ۲۰۲۴ تا امروز ثبات قیمت داشتیم و تضمین ۱۰۰٪ کف قیمت می‌دیم! کافیه خدماتت رو به سبد اضافه کنی، توی بخش پروفایل مشخصاتت رو ثبت کنی و بعدش با یه کلیک فاکتورت رو کپی یا دانلود کنی و برای اپراتورهای پشتیبانی بفرستی:',
      shortcuts: ['section:profile-order', 'section:about'],
    };
  }

  return {
    reply:
      'ای ول به انرژی‌ت! برای اینکه سریع‌تر به نمره ۲۰ و هدف تحصیلیت برسی، می‌تونی از خدمات آزمون‌یار (با ۲۵٪ تخفیف)، تألیف جزوات خلاصه یا بسته‌های شب امتحان استفاده کنی و بعدش هم از بخش پروفایل و فاکتور سفارشت رو نهایی کنی. بزن روی شورت‌کات‌های زیر تا مستقیم بریم سر اصل مطلب:',
    shortcuts: ['cat:exam-aid', 'cat:notes-authoring', 'section:profile-order'],
  };
}

export const ZarinoChatbot: React.FC<ZarinoChatbotProps> = ({
  onJumpToSection,
  onJumpToServiceCategory,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'zarino',
      text: WELCOME_TEXT,
      shortcuts: ['cat:exam-aid', 'cat:notes-authoring', 'section:about'],
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const handleShortcutClick = (shortcutId: string) => {
    const meta = SHORTCUT_MAP[shortcutId];
    if (!meta) return;

    if (meta.type === 'external') {
      window.open(meta.target, '_blank', 'noopener,noreferrer');
      return;
    }

    if (meta.type === 'category') {
      onJumpToServiceCategory(meta.target);
      return;
    }

    onJumpToSection(meta.target);
  };

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');

    // On GitHub Pages static hosting (*.github.io), no Node backend exists — route immediately
    if (
      typeof window !== 'undefined' &&
      window.location.hostname.toLowerCase().endsWith('.github.io')
    ) {
      const routed = staticZarinoRouter(clean);
      setMessages((prev) => [
        ...prev,
        {
          id: `z-${Date.now()}`,
          role: 'zarino',
          text: routed.reply,
          shortcuts: routed.shortcuts,
        },
      ]);
      return;
    }

    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8500);

    try {
      const response = await fetch('./api/zarino', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: clean,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      // If hosted statically on GitHub Pages without Node backend, use built-in smart router
      if (
        response.status === 404 ||
        response.status === 405 ||
        !contentType.includes('application/json')
      ) {
        const routed = staticZarinoRouter(clean);
        setMessages((prev) => [
          ...prev,
          {
            id: `z-${Date.now()}`,
            role: 'zarino',
            text: routed.reply,
            shortcuts: routed.shortcuts,
          },
        ]);
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        const rawErr = String(data?.message || '');
        const isHighDemand =
          rawErr.includes('503') || rawErr.includes('UNAVAILABLE') || rawErr.includes('high demand');
        const friendlyErr =
          data?.error === 'MISSING_API_KEY'
            ? data.message
            : isHighDemand
            ? 'سرور هوش مصنوعی گوگل الان شلوغه (ترافیک لحظه‌ای)! لطفاً چند ثانیه بعد دوباره امتحان کن یا از میانبرهای پایین مستقیم وارد بخش مورد نظرت شو:'
            : rawErr || 'ارتباط با سرویس هوش مصنوعی با خطا مواجه شد. لطفاً دوباره تلاش کنید.';

        setMessages((prev) => [
          ...prev,
          {
            id: `z-err-${Date.now()}`,
            role: 'zarino',
            text: friendlyErr,
            isError: true,
            retryQuery: clean,
            shortcuts: ['cat:exam-aid', 'cat:notes-authoring', 'section:profile-order'],
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `z-${Date.now()}`,
          role: 'zarino',
          text: data.reply,
          shortcuts: Array.isArray(data.shortcuts) ? data.shortcuts : [],
        },
      ]);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMessages((prev) => [
          ...prev,
          {
            id: `z-timeout-${Date.now()}`,
            role: 'zarino',
            text: 'پاسخ‌گویی سرور هوش مصنوعی طول کشید. لطفاً دوباره ارسال کن یا مستقیم روی یکی از دکمه‌های زیر بزن:',
            isError: true,
            retryQuery: clean,
            shortcuts: ['cat:exam-aid', 'cat:notes-authoring', 'section:about'],
          },
        ]);
      } else {
        // Static / offline environment without /api/zarino backend
        const routed = staticZarinoRouter(clean);
        setMessages((prev) => [
          ...prev,
          {
            id: `z-${Date.now()}`,
            role: 'zarino',
            text: routed.reply,
            shortcuts: routed.shortcuts,
          },
        ]);
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 left-4 lg:bottom-6 lg:left-6 z-40 flex flex-col items-start gap-3">
      {/* Chat Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="گفتگو با دستیار هوشمند زرینو"
          className="w-[calc(100vw-2rem)] sm:w-[390px] max-h-[72vh] rounded-2xl bg-[#181a1d]/95 backdrop-blur-xl border border-[#E9D19B]/45 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-gradient-to-l from-[#25221b] to-[#1a1c1e] border-b border-[#E9D19B]/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="relative w-10 h-10 rounded-full bg-[#121416] border border-[#E9D19B]/70 flex items-center justify-center shrink-0">
                <GoldenGlassesSvg className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#E9D19B] flex items-center gap-1.5">
                  <span>زرینو</span>
                  <Sparkles className="w-3.5 h-3.5" />
                </h3>
                <p className="text-[11px] text-[#d0c5b5]">راهنمای بامزه و هوشمند زرین‌اکزم</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="بستن چت زرینو"
              className="w-8 h-8 rounded-lg bg-[#202327] text-[#d0c5b5] hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5 text-right">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 ${
                  msg.role === 'user' ? 'items-start' : 'items-end'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-l from-[#E9D19B] to-[#d2b477] text-[#261a00] font-semibold rounded-tr-sm'
                      : msg.isError
                      ? 'bg-red-500/15 border border-red-400/40 text-red-200 rounded-tl-sm'
                      : 'bg-[#202327] border border-white/10 text-[#e2e2e5] rounded-tl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Shortcut Buttons & Retry */}
                {msg.role === 'zarino' && ((msg.shortcuts && msg.shortcuts.length > 0) || msg.retryQuery) && (
                  <div className="flex flex-wrap justify-end gap-1.5 max-w-[95%]">
                    {msg.retryQuery && (
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => sendMessage(msg.retryQuery!)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#E9D19B] text-[#261a00] text-[11px] font-extrabold cursor-pointer hover:brightness-105 transition-all disabled:opacity-50"
                      >
                        تلاش مجدد
                      </button>
                    )}
                    {msg.shortcuts?.map((sid) => {
                      const meta = SHORTCUT_MAP[sid];
                      if (!meta) return null;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => handleShortcutClick(sid)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#26231c] border border-[#E9D19B]/50 text-[#E9D19B] hover:bg-[#E9D19B] hover:text-[#261a00] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>{meta.label}</span>
                          {meta.type === 'external' ? (
                            <ExternalLink className="w-3 h-3" />
                          ) : (
                            <ArrowUpLeft className="w-3 h-3" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-end">
                <div className="px-3.5 py-2 rounded-2xl bg-[#202327] border border-white/10 text-xs text-[#E9D19B]">
                  زرینو داره دو سوته فکر می‌کنه...
                </div>
              </div>
            )}

            {/* Default Preset Questions */}
            <div className="pt-2 border-t border-white/5 flex flex-col gap-1.5">
              <span className="text-[11px] text-[#B9BFC6]">سوالات سریع پیش‌فرض:</span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendMessage(q)}
                    className="text-right px-2.5 py-1.5 rounded-xl bg-[#141619] border border-white/10 hover:border-[#E9D19B]/60 text-[11px] text-[#d0c5b5] hover:text-[#E9D19B] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div ref={listEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-[#141619] border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="سوالت رو از زرینو بپرس..."
              className="flex-1 h-10 px-3 rounded-xl bg-[#202327] border border-white/10 text-xs sm:text-sm text-white placeholder:text-[#B9BFC6]/50 focus:outline-none focus:border-[#E9D19B]"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="ارسال پیام به زرینو"
              className="w-10 h-10 rounded-xl bg-gradient-to-l from-[#E9D19B] via-[#d2b477] to-[#94743E] text-[#261a00] flex items-center justify-center shrink-0 disabled:opacity-40 cursor-pointer hover:brightness-105 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Bottom-Left Floating Button with "از من بپرس!" badge & Rotating Neon Halo + Golden Glasses */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="باز کردن چت‌بات هوشمند زرینو"
        className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E9D19B]"
      >
        {/* Prompt box above/on the icon */}
        <span className="mb-1.5 px-2.5 py-1 rounded-lg bg-[#202327]/95 border border-[#E9D19B]/70 text-[#E9D19B] text-[11px] font-extrabold shadow-[0_4px_16px_rgba(233,209,155,0.3)] whitespace-nowrap">
          از من بپرس!
        </span>

        {/* Circle with Rotating Neon Halo + Golden Glasses SVG */}
        <span className="relative w-15 h-15 rounded-full flex items-center justify-center">
          <span className="zarino-halo" aria-hidden="true" />
          <span className="relative z-10 w-14 h-14 rounded-full bg-[#141619] border border-[#E9D19B]/80 flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
            <GoldenGlassesSvg className="w-8 h-8" />
          </span>
        </span>
      </button>
    </div>
  );
};

const GoldenGlassesSvg: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="glassesGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF2BF" />
        <stop offset="50%" stopColor="#E9D19B" />
        <stop offset="100%" stopColor="#94743E" />
      </linearGradient>
    </defs>
    {/* Left & Right round-luxury lenses */}
    <circle
      cx="20"
      cy="34"
      r="11"
      fill="rgba(233,209,155,0.14)"
      stroke="url(#glassesGold)"
      strokeWidth="3.5"
    />
    <circle
      cx="44"
      cy="34"
      r="11"
      fill="rgba(233,209,155,0.14)"
      stroke="url(#glassesGold)"
      strokeWidth="3.5"
    />
    {/* Bridge */}
    <path
      d="M31 33C31.7 31 32.3 31 33 33"
      stroke="url(#glassesGold)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Temple arms */}
    <path
      d="M9 32L4 28M55 32L60 28"
      stroke="url(#glassesGold)"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Subtle lens glint */}
    <path
      d="M15.5 29.5L19 26M39.5 29.5L43 26"
      stroke="#FFF7D6"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);
