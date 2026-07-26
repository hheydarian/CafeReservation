import { cookies } from "next/headers";
import { prisma } from "./prisma";

// نوع داده جلسه کاربر (سمت سرور)
export type SessionUser = {
  id: string;
  phone: string;
  name: string | null;
  role: string;
};

// نام کوکی برای ذخیره شناسه کاربر
export const SESSION_COOKIE_NAME = "cafe_session_user_id";

/**
 * دریافت کاربر فعلی از روی کوکی در سمت سرور.
 * در صورتی که کاربر وارد نشده باشد null برمی‌گرداند.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = cookies();
    const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!userId) return null;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, phone: true, name: true, role: true },
    });

    return user ?? null;
  } catch (error) {
    console.error("خطا در دریافت کاربر فعلی:", error);
    return null;
  }
}

/**
 * تنظیم کوکی جلسه کاربر (در هدر پاسخ).
 * این تابع باید در Route Handler قبل از بازگرداندن Response فراخوانی شود.
 */
export function setSessionCookie(userId: string): string {
  // کوکی را برای ۳۰ روز تنظیم می‌کنیم
  const maxAge = 60 * 60 * 24 * 30;
  return `${SESSION_COOKIE_NAME}=${userId}; Path=/; Max-Age=${maxAge}; SameSite=Lax; HttpOnly`;
}

/**
 * پاک کردن کوکی جلسه کاربر (برای خروج).
 */
export function clearSessionCookie(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly`;
}

/**
 * بررسی معتبر بودن شماره موبایل ایرانی
 */
export function isValidIranPhone(phone: string): boolean {
  // فرمت صحیح: 09XXXXXXXXX (دقیقاً ۱۱ رقم، شروع با 09)
  return /^09\d{9}$/.test(phone.trim());
}
