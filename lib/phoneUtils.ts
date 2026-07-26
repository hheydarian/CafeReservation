// توابع کمکی مربوط به شماره موبایل - قابل استفاده در کلاینت و سرور
import { toEnglishDigits } from "./utils";

/**
 * بررسی اعتبار شماره موبایل ایرانی (سمت کلاینت)
 * فرمت صحیح: 09XXXXXXXXX
 */
export function isValidPhoneClient(phone: string): boolean {
  const normalized = toEnglishDigits(phone).replace(/\s/g, "");
  return /^09\d{9}$/.test(normalized);
}

/**
 * نرمال‌سازی شماره موبایل (حذف فاصله‌ها و تبدیل ارقام)
 */
export function normalizePhone(phone: string): string {
  return toEnglishDigits(phone).replace(/\s/g, "");
}

/**
 * فرمت‌بندی شماره موبایل برای نمایش: 0912 345 6789
 */
export function formatPhoneDisplay(phone: string): string {
  const normalized = normalizePhone(phone);
  if (normalized.length !== 11) return phone;
  return `${normalized.slice(0, 4)} ${normalized.slice(4, 7)} ${normalized.slice(7)}`;
}
