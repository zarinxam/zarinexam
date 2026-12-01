import { CartItem, UserProfile } from '../types';

export const EDUCATION_LEVEL_LABELS: Record<string, string> = {
  middle_school: 'متوسطه اول (راهنمایی)',
  highschool: 'متوسطه دوم (غیرکنکوری)',
  konkur: 'داوطلب کنکور سراسری',
  final_exam: 'امتحانات نهایی',
  bachelor: 'دانشجوی کارشناسی',
  master: 'دانشجوی کارشناسی‌ارشد',
  phd: 'دانشجوی دکتری تخصصی',
  other: 'سایر مقاطع',
};

export function formatToman(amount: number): string {
  if (amount === 0) return 'رایگان';
  return `${amount.toLocaleString('fa-IR')} تومان`;
}

export function getEducationLabel(value: string): string {
  return EDUCATION_LEVEL_LABELS[value] || value || 'ثبت نشده';
}

export function buildProfileText(profile: UserProfile): string {
  const now = new Date().toLocaleString('fa-IR');
  return [
    '════════════════════════════════════',
    '        مشخصات پروفایل شخصی — زرین‌اکزم',
    '════════════════════════════════════',
    `نام و نام خانوادگی: ${profile.fullName || 'ثبت نشده'}`,
    `شماره تماس همراه: ${profile.phone || 'ثبت نشده'}`,
    `آیدی ارتباطی (تلگرام / روبیکا / ایمیل): ${profile.messengerId || 'ثبت نشده'}`,
    `مقطع تحصیلی: ${getEducationLabel(profile.educationLevel)}`,
    `رشته / گرایش تحصیلی: ${profile.major || 'ثبت نشده'}`,
    `شهر / استان: ${profile.city || 'ثبت نشده'}`,
    `توضیحات و شرایط ویژه: ${profile.bioNotes || 'ندارد'}`,
    `تاریخ خروجی: ${now}`,
    '════════════════════════════════════',
  ].join('\n');
}

export function buildInvoiceText(params: {
  trackingCode: string;
  profile: UserProfile;
  items: CartItem[];
  orderNotes: string;
  totalPrice: number;
  totalSavings: number;
}): string {
  const { trackingCode, profile, items, orderNotes, totalPrice, totalSavings } = params;
  const now = new Date().toLocaleString('fa-IR');

  const itemLines =
    items.length > 0
      ? items.map((item, idx) => {
          const optionPart = item.selectedOptionLabel ? ` (${item.selectedOptionLabel})` : '';
          const discountPart =
            item.discountPercent && item.originalPrice
              ? ` [قیمت اصلی: ${formatToman(item.originalPrice)} | ${item.discountPercent}٪ تخفیف]`
              : '';
          return `${(idx + 1).toLocaleString('fa-IR')}. ${item.categoryTitle} — ${item.name}${optionPart}\n   مبلغ نهایی: ${formatToman(item.price)}${discountPart}`;
        })
      : ['موردی در سبد انتخاب نشده است (درخواست ثبت عمومی / مشاوره پیش از خرید)'];

  return [
    '════════════════════════════════════════',
    '        فاکتور رسمی سفارش و مشخصات — زرین‌اکزم',
    '════════════════════════════════════════',
    `کد رهگیری فاکتور: ${trackingCode}`,
    `تاریخ و زمان صدور: ${now}`,
    '',
    '── مشخصات سفارش‌دهنده ──',
    `نام و نام خانوادگی: ${profile.fullName || 'ثبت نشده'}`,
    `شماره تماس: ${profile.phone || 'ثبت نشده'}`,
    `آیدی تلگرام / روبیکا: ${profile.messengerId || 'ثبت نشده'}`,
    `مقطع تحصیلی: ${getEducationLabel(profile.educationLevel)}`,
    `رشته / گرایش: ${profile.major || 'ثبت نشده'}`,
    `شهر / استان: ${profile.city || 'ثبت نشده'}`,
    `یادداشت پروفایل: ${profile.bioNotes || 'ندارد'}`,
    '',
    '── اقلام و خدمات انتخاب‌شده ──',
    ...itemLines,
    '',
    '── جمع‌بندی مالی ──',
    ...(totalSavings > 0 ? [`سود شما از تخفیف‌ها: ${formatToman(totalSavings)}`] : []),
    `مبلغ قابل پرداخت: ${formatToman(totalPrice)}`,
    `توضیحات تکمیلی سفارش: ${orderNotes || 'ندارد'}`,
    '════════════════════════════════════════',
    'زرین‌اکزم | کف قیمت، سقف موفقیت',
    'جهت ارسال به پشتیبانی، تلگرام یا روبیکا آماده است.',
  ].join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(filename: string, content: string): void {
  const bom = '\uFEFF';
  const blob = new Blob([bom + content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
