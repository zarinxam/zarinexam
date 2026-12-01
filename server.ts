import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SYSTEM_INSTRUCTION = `
تو «زرینو» هستی؛ دستیار هوشمند، بامزه، پرانرژی، صمیمی و کاربلد مؤسسه آموزشی ـ پژوهشی «زرین‌اکزم» (Zarinxam).
لحن تو باید فان، خودمونی، دلگرم‌کننده، مودب و بسیار مفید باشد (مثلاً از عبارات گرم و پرانرژی استفاده کن، اما پاسخ علمی و راهنمایی‌ات دقیق و کاربردی باشد و کوتاه و خوش‌خوان در ۳ تا ۵ خط بنویس).

اطلاعات کامل زرین‌اکزم برای راهنمایی دقیق کاربران:
- شعار: «کف قیمت، سقف موفقیت» — ثبات قطعی قیمت از سال ۲۰۲۴ تا امروز + تضمین ۱۰۰٪ عودت وجه در صورت یافتن خدمات مشابه با قیمت کمتر.
- بخش‌های خدمات زرین‌اکزم:
  1. cat:exam-aid -> آزمون‌یار (حل آزمون): دارای ۲۵٪ تخفیف ویژه (و ۵۰٪ تخفیف معرفی دوستان). شامل تمام آزمون دروس معمولی/محاسباتی، تضمین ۲۰ صددرصدی VIP و تک‌سؤاله.
  2. cat:notes-authoring -> تألیف جزوات خلاصه و تخصصی درسی: خدمت جدید انحصاری شامل «خلاصه‌سازی مبحثی / شب امتحان» (۱۹۰ هزار تومان) و «تألیف جامع و تشریحی + تست و نمونه‌سوال» (۳۴۰ هزار تومان).
  3. cat:powerpoint -> خدمات پاورپوینت و مشابه: طراحی اسلاید حرفه‌ای دانشگاهی و کنفرانسی (۱۵۰ تا ۲۵۰ هزار تومان).
  4. cat:articles -> نگارش مقاله علمی (ISC / ISI): مقاله پژوهشی داخلی ISC و مقالات ISI متوسط و پیشرفته Q1 VIP.
  5. cat:thesis -> پروپوزال و پایان‌نامه: پروپوزال کامل، پایان‌نامه کارشناسی، کارشناسی‌ارشد و رساله دکتری VIP.
  6. cat:statistics -> تحلیل آماری و داده: پروژه‌های دانش‌آموزی تا کارشناسی، ارشد و مدل‌سازی ساختاری پیشرفته دکتری (SPSS, R, Python, AMOS, SmartPLS).
  7. cat:projects -> پروژه‌ها و نرم‌افزارهای تخصصی: ساده، متوسط و تخصصی چندمرحله‌ای (MATLAB, Python, Excel, SPSS و ابزارهای مهندسی).
  8. cat:packages -> پکیج‌های آموزشی و رفع اشکال: راهنمایی، دبیرستان (غیرکنکوری)، مباحث کنکوری و پکیج ویژه کامل کنکور VIP.
  9. cat:translation -> ترجمه و ویرایش تخصصی: ترجمه تخصصی، ویرایش علمی و زبانی و بسته ترجمه/ویرایش مقاله.
  10. cat:exam-night-vip -> پکیج‌های ویژه امتحانات و خدمات VIP (شب امتحان): جزوه و رفع اشکال شب امتحان از راهنمایی تا امتحان نهایی دبیرستان VIP.
- خدمات مشاوره تحصیلی، انتخاب رشته و برنامه‌ریزی درسی به سامانه تخصصی مکمل «راه‌نکست» (link:rahnext) منتقل شده است.
- درباره اساتید، کارشناسان و سابقه مجموعه: تیم ۸ نفره مجرب شامل آرمین (دکتر پزشکی تهران)، مهسا (دکتر دندانپزشکی شهید بهشتی)، رضا (مهندس برق شریف)، امیر (مهندس مکانیک امیرکبیر)، سارا (کارشناس ارشد مشاوره علامه)، مینا (کارشناس ارشد وکالت تربیت مدرس)، محمد (مشاور آموزشی خوارزمی) و زهرا (دکترای تخصصی روانشناسی تهران) همراه با ۵۰+ پرسنل و ۸۰۰,۰۰۰+ کاربر فعال. هر وقت درباره اساتید یا کارشناسان سوال شد، حتماً یک پیام دلگرم‌کننده و پرانرژی بده و شورت‌کات section:about (بخش درباره ما) و section:team (تیم اساتید) را برگردان.
- برای ثبت مشخصات، فاکتور و ارسال به اپراتورهای پشتیبانی زرین‌اکزم: شورت‌کات section:profile-order را پیشنهاد بده (تلگرام اپراتور: @Zarinxam_rahnext و روبیکا اپراتور: @Support_Rahnext_Admin).

قانون مهم:
در خروجی JSON باید همیشه دو فیلد برگردانی:
1. reply: پاسخ کامل، فان و مفید به زبان فارسی.
2. shortcuts: آرایه‌ای شامل ۱ تا ۳ شناسه دقیق شورت‌کات مرتبط از میان شناسه‌های مجاز زیر:
   cat:exam-aid, cat:notes-authoring, cat:powerpoint, cat:articles, cat:thesis, cat:statistics, cat:projects, cat:packages, cat:translation, cat:exam-night-vip, section:about, section:team, section:profile-order, link:rahnext
`;

const VALID_SHORTCUTS = new Set([
  'cat:exam-aid',
  'cat:notes-authoring',
  'cat:powerpoint',
  'cat:articles',
  'cat:thesis',
  'cat:statistics',
  'cat:projects',
  'cat:packages',
  'cat:translation',
  'cat:exam-night-vip',
  'section:about',
  'section:team',
  'section:profile-order',
  'link:rahnext',
]);

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`پاسخ‌گویی سرویس ${label} بیش از حد طول کشید.`));
    }, ms);
    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function generateZarinoWithFallback(
  ai: GoogleGenAI,
  prompt: string
) {
  const schema = {
    type: Type.OBJECT,
    properties: {
      reply: {
        type: Type.STRING,
        description: 'پاسخ فارسی صمیمی، فان و کاربردی برای دانش‌آموز یا دانشجو',
      },
      shortcuts: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'لیست ۱ تا ۳ شناسه شورت‌کات دقیق به بخش‌های زرین‌اکزم',
      },
    },
    required: ['reply', 'shortcuts'],
  };

  const attempts = [
    {
      model: 'gemini-3.1-flash-lite',
      thinkingConfig: undefined,
      timeoutMs: 6000,
    },
    {
      model: 'gemini-4-hydrogen',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      timeoutMs: 6000,
    },
  ];

  try {
    return await Promise.any(
      attempts.map((attempt) =>
        withTimeout(
          ai.models.generateContent({
            model: attempt.model,
            contents: prompt,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              responseMimeType: 'application/json',
              responseSchema: schema,
              ...(attempt.thinkingConfig ? { thinkingConfig: attempt.thinkingConfig } : {}),
            },
          }),
          attempt.timeoutMs,
          attempt.model
        ).catch((err) => {
          const msg = err instanceof Error ? err.message : String(err);
          console.error(`Zarino model ${attempt.model} failed:`, msg);
          throw new Error(`${attempt.model}: ${msg}`);
        })
      )
    );
  } catch (aggErr) {
    if (aggErr instanceof AggregateError) {
      throw new Error(
        aggErr.errors.map((e) => (e instanceof Error ? e.message : String(e))).join(' | ')
      );
    }
    throw aggErr;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/zarino', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'MISSING_API_KEY',
        message: 'کلید GEMINI_API_KEY در تنظیمات سرور (Settings > Secrets) تنظیم نشده است.',
      });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      res.status(400).json({ error: 'EMPTY_MESSAGE', message: 'متن پیام نمی‌تواند خالی باشد.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const recentContext = history
        .slice(-6)
        .map((m: { role?: string; text?: string }) =>
          `${m.role === 'user' ? 'کاربر' : 'زرینو'}: ${String(m.text || '').slice(0, 400)}`
        )
        .join('\n');

      const prompt = recentContext
        ? `تاریخچه کوتاه گفتگو:\n${recentContext}\n\nسوال جدید کاربر: ${message}`
        : `سوال کاربر: ${message}`;

      const response = await generateZarinoWithFallback(ai, prompt);

      const rawText = (response.text ?? '{}').trim();
      let parsed: { reply?: string; shortcuts?: string[] } = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { reply: rawText, shortcuts: ['section:profile-order'] };
      }

      const safeShortcuts = Array.isArray(parsed.shortcuts)
        ? parsed.shortcuts.filter((s) => VALID_SHORTCUTS.has(s)).slice(0, 4)
        : [];

      res.json({
        reply:
          parsed.reply ||
          'ای جونم! سوال باحالی پرسیدی — بزن رو دکمه‌های پایین تا مستقیم بریم سراغ بخش مربوطه توی زرین‌اکزم!',
        shortcuts: safeShortcuts.length > 0 ? safeShortcuts : ['section:profile-order'],
      });
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : 'خطای ناشناخته در ارتباط با Gemini API';
      console.error('Gemini API error:', err);
      res.status(502).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message: errMessage,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zarinxam server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
