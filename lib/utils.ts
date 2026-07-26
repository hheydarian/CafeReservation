// توابع کمکی عمومی سامانه

/**
 * ترکیب کلاس‌های شرطی (مشابه clsx)
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * تولید کد OTP چهار رقمی تصادفی
 */
export function generateOtpCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

/**
 * تولید کد پیگیری رزرو (ترکیبی از حرف و عدد)
 */
export function generateTrackingCode(): string {
  const timestamp = Date.now().toString(36).toUpperCase().slice(-5);
  const random = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `RES-${timestamp}${random}`;
}

/**
 * تبدیل اعداد انگلیسی به فارسی
 */
export function toPersianDigits(input: string | number): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(input).replace(/[0-9]/g, (d) => persianDigits[Number(d)]);
}

/**
 * تبدیل اعداد فارسی به انگلیسی
 */
export function toEnglishDigits(input: string): string {
  const persianToEnglish: Record<string, string> = {
    "۰": "0",
    "۱": "1",
    "۲": "2",
    "۳": "3",
    "۴": "4",
    "۵": "5",
    "۶": "6",
    "۷": "7",
    "۸": "8",
    "۹": "9",
    "٠": "0",
    "١": "1",
    "٢": "2",
    "٣": "3",
    "٤": "4",
    "٥": "5",
    "٦": "6",
    "٧": "7",
    "٨": "8",
    "٩": "9",
  };
  return input.replace(
    /[۰-۹٠-٩]/g,
    (d) => persianToEnglish[d] ?? d
  );
}

/**
 * فرمت‌بندی قیمت به تومان با جداکننده هزارگان
 */
export function formatPrice(amount: number): string {
  return toPersianDigits(amount.toLocaleString("en-US")) + " تومان";
}

/**
 * نمایش برچسب وضعیت رزرو به فارسی
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: "در انتظار",
    confirmed: "تایید شده",
    cancelled: "لغو شده",
  };
  return labels[status] ?? status;
}

/**
 * نمایش برچسب رنگ وضعیت برای Tailwind
 */
export function getStatusColor(status: string): {
  bg: string;
  text: string;
  dot: string;
} {
  const colors: Record<string, { bg: string; text: string; dot: string }> = {
    pending: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      dot: "bg-amber-500",
    },
    confirmed: {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      dot: "bg-emerald-500",
    },
    cancelled: {
      bg: "bg-rose-50",
      text: "text-rose-700",
      dot: "bg-rose-500",
    },
  };
  return colors[status] ?? colors.pending;
}

/**
 * نمایش ستاره‌های امتیاز بر اساس عدد
 */
export function renderStars(rating: number): { full: number; half: boolean } {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return { full, half };
}

/**
 * تولید لیست ساعت‌های باز کافه (هر نیم ساعت)
 */
export function generateTimeSlots(openTime: string, closeTime: string): string[] {
  const slots: string[] = [];
  const [openH, openM] = openTime.split(":").map(Number);
  const [closeH, closeM] = closeTime.split(":").map(Number);

  let current = openH * 60 + openM;
  const end = closeH * 60 + closeM;

  while (current < end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(
      `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`
    );
    current += 30;
  }

  return slots;
}

/**
 * تبدیل تاریخ میلادی به شمسی (الگوریتم استاندارد)
 * خروجی: "1403/01/15"
 */
export function toJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy: number;
  if (gy > 1600) {
    jy = 979;
    gy -= 1600;
  } else {
    jy = 0;
    gy -= 621;
  }
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) -
    80 +
    gd +
    g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm =
    days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd =
    1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

/**
 * دریافت تاریخ شمسی امروز به صورت رشته
 */
export function getTodayJalali(): string {
  const now = new Date();
  const [jy, jm, jd] = toJalali(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate()
  );
  return `${jy}/${jm.toString().padStart(2, "0")}/${jd.toString().padStart(2, "0")}`;
}

/**
 * ساخت لیست ۱۴ روز آینده به شمسی برای انتخاب در فرم رزرو
 */
export function getNext14DaysJalali(): { value: string; label: string }[] {
  const days: { value: string; label: string }[] = [];
  const now = new Date();
  for (let i = 0; i < 14; i++) {
    const date = new Date(now);
    date.setDate(now.getDate() + i);
    const [jy, jm, jd] = toJalali(
      date.getFullYear(),
      date.getMonth() + 1,
      date.getDate()
    );
    const value = `${jy}/${jm.toString().padStart(2, "0")}/${jd.toString().padStart(2, "0")}`;
    const weekdayNames = [
      "یکشنبه",
      "دوشنبه",
      "سه‌شنبه",
      "چهارشنبه",
      "پنجشنبه",
      "جمعه",
      "شنبه",
    ];
    const weekday = weekdayNames[date.getDay()];
    const monthNames = [
      "فروردین",
      "اردیبهشت",
      "خرداد",
      "تیر",
      "مرداد",
      "شهریور",
      "مهر",
      "آبان",
      "آذر",
      "دی",
      "بهمن",
      "اسفند",
    ];
    const label = `${weekday} ${toPersianDigits(jd)} ${monthNames[jm - 1]}`;
    days.push({ value, label });
  }
  return days;
}
