import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  setSessionCookie,
  clearSessionCookie,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { generateOtpCode } from "@/lib/utils";
import { normalizePhone, isValidPhoneClient } from "@/lib/phoneUtils";

const OTP_EXPIRY_MINUTES = 5;

/**
 * POST - مدیریت سه مرحله احراز هویت OTP:
 *   phase: "send"     → تولید و ذخیره کد، بازگرداندن کد برای تست
 *   phase: "verify"   → تایید کد و ورود (یا اطلاع نیاز به ثبت‌نام)
 *   phase: "complete"  → تکمیل ثبت‌نام کاربر جدید با نام
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phase } = body as { phase?: string };

    if (phase === "send") {
      return await handleSendOtp(body);
    } else if (phase === "verify") {
      return await handleVerifyOtp(body);
    } else if (phase === "complete") {
      return await handleCompleteProfile(body);
    }

    return NextResponse.json(
      { error: "فاز نامعتبر است" },
      { status: 400 }
    );
  } catch (error) {
    console.error("OTP API error:", error);
    return NextResponse.json(
      { error: "خطای سرور در پردازش درخواست" },
      { status: 500 }
    );
  }
}

// ===== مرحله ۱: ارسال کد =====
async function handleSendOtp(body: { phone?: string }) {
  const phone = body.phone ? normalizePhone(body.phone) : "";

  if (!isValidPhoneClient(phone)) {
    return NextResponse.json(
      { error: "شماره موبایل معتبر نیست" },
      { status: 400 }
    );
  }

  // حذف کدهای قبلی منقضی شده این شماره
  await prisma.otpCode.deleteMany({
    where: { phone, verified: false },
  });

  // تولید کد جدید
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await prisma.otpCode.create({
    data: { phone, code, expiresAt },
  });

  // در محیط توسعه/تست، کد را برمی‌گردانیم تا قابل نمایش باشد
  // در محیط تولید واقعی، اینجا کد از طریق SMS ارسال می‌شود
  return NextResponse.json({
    success: true,
    code, // ⚠️ فقط برای تست نمایش داده می‌شود
    message: "کد تایید ارسال شد",
    expiresIn: OTP_EXPIRY_MINUTES * 60,
  });
}

// ===== مرحله ۲: تایید کد =====
async function handleVerifyOtp(body: {
  phone?: string;
  code?: string;
}) {
  const phone = body.phone ? normalizePhone(body.phone) : "";
  const code = (body.code || "").trim();

  if (!isValidPhoneClient(phone)) {
    return NextResponse.json(
      { error: "شماره موبایل معتبر نیست" },
      { status: 400 }
    );
  }

  if (!/^\d{4}$/.test(code)) {
    return NextResponse.json(
      { error: "کد باید ۴ رقم باشد" },
      { status: 400 }
    );
  }

  // یافتن جدیدترین کد معتبر برای این شماره
  const otpRecord = await prisma.otpCode.findFirst({
    where: { phone, verified: false },
    orderBy: { createdAt: "desc" },
  });

  if (!otpRecord) {
    return NextResponse.json(
      { error: "کدی برای این شماره یافت نشد. دوباره درخواست کنید." },
      { status: 404 }
    );
  }

  if (otpRecord.expiresAt < new Date()) {
    return NextResponse.json(
      { error: "کد منقضی شده است. کد جدید درخواست کنید." },
      { status: 410 }
    );
  }

  if (otpRecord.code !== code) {
    return NextResponse.json(
      { error: "کد تایید اشتباه است" },
      { status: 401 }
    );
  }

  // علامت‌گذاری کد به عنوان تایید شده
  await prisma.otpCode.update({
    where: { id: otpRecord.id },
    data: { verified: true },
  });

  // بررسی وجود کاربر
  const existingUser = await prisma.user.findUnique({
    where: { phone },
  });

  if (existingUser) {
    // کاربر قبلی → ورود مستقیم
    const headers = new Headers();
    headers.append("Set-Cookie", setSessionCookie(existingUser.id));

    return NextResponse.json(
      {
        success: true,
        user: {
          id: existingUser.id,
          phone: existingUser.phone,
          name: existingUser.name,
          role: existingUser.role,
        },
      },
      { status: 200, headers }
    );
  }

  // کاربر جدید → نیاز به تکمیل پروفایل
  return NextResponse.json({
    success: true,
    needsName: true,
    message: "برای تکمیل ثبت‌نام نام خود را وارد کنید",
  });
}

// ===== مرحله ۳: تکمیل ثبت‌نام =====
async function handleCompleteProfile(body: {
  phone?: string;
  name?: string;
}) {
  const phone = body.phone ? normalizePhone(body.phone) : "";
  const name = (body.name || "").trim();

  if (!isValidPhoneClient(phone)) {
    return NextResponse.json(
      { error: "شماره موبایل معتبر نیست" },
      { status: 400 }
    );
  }

  if (name.length < 2) {
    return NextResponse.json(
      { error: "نام باید حداقل ۲ کاراکتر باشد" },
      { status: 400 }
    );
  }

  // بررسی اینکه آیا کد OTP تایید شده برای این شماره وجود دارد
  const verifiedOtp = await prisma.otpCode.findFirst({
    where: { phone, verified: true },
    orderBy: { createdAt: "desc" },
  });

  if (!verifiedOtp) {
    return NextResponse.json(
      { error: "ابتدا باید کد تایید را وارد کنید" },
      { status: 403 }
    );
  }

  // اگر در حین ثبت‌نام کاربر ساخته شده بود، آپدیت می‌کنیم
  const existingUser = await prisma.user.findUnique({
    where: { phone },
  });

  let user;
  if (existingUser) {
    user = await prisma.user.update({
      where: { id: existingUser.id },
      data: { name },
    });
  } else {
    user = await prisma.user.create({
      data: { phone, name, role: "user" },
    });
  }

  const headers = new Headers();
  headers.append("Set-Cookie", setSessionCookie(user.id));

  return NextResponse.json(
    {
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role,
      },
    },
    { status: 200, headers }
  );
}

/**
 * DELETE - خروج کاربر (پاک کردن کوکی جلسه)
 */
export async function DELETE() {
  const headers = new Headers();
  headers.append("Set-Cookie", clearSessionCookie());

  return NextResponse.json(
    { success: true, message: "خروج با موفقیت انجام شد" },
    { status: 200, headers }
  );
}
