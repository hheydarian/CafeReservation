import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateTrackingCode } from "@/lib/utils";

/**
 * GET - دریافت لیست رزروها
 * پارامترهای کوئری:
 *   cafeId → فیلتر بر اساس کافه
 *   mine   → فقط رزروهای کاربر فعلی (mine=1)
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "برای مشاهده رزروها باید وارد شوید" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const cafeId = searchParams.get("cafeId")?.trim() || "";
    const mine = searchParams.get("mine") === "1";

    const where: {
      cafeId?: string;
      userId?: string;
    } = {};

    if (cafeId) {
      where.cafeId = cafeId;
    }

    if (mine) {
      where.userId = user.id;
    } else {
      // برای مشاهده همه رزروها باید ادمین باشیم (در پنل مدیریت)
      if (user.role !== "admin") {
        where.userId = user.id;
      }
    }

    const reservations = await prisma.reservation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        cafe: {
          select: { id: true, name: true, district: true },
        },
        user: {
          select: { id: true, name: true, phone: true },
        },
      },
    });

    return NextResponse.json({ reservations });
  } catch (error) {
    console.error("Get reservations error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت رزروها" },
      { status: 500 }
    );
  }
}

/**
 * POST - ثبت رزرو جدید
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "برای ثبت رزرو باید وارد شوید" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { cafeId, date, time, guests, note } = body as {
      cafeId?: string;
      date?: string;
      time?: string;
      guests?: number;
      note?: string;
    };

    // اعتبارسنجی
    if (!cafeId || !date || !time) {
      return NextResponse.json(
        { error: "کافه، تاریخ و ساعت الزامی هستند" },
        { status: 400 }
      );
    }

    const guestsNum = Number(guests);
    if (!Number.isFinite(guestsNum) || guestsNum < 1 || guestsNum > 20) {
      return NextResponse.json(
        { error: "تعداد نفرات باید بین ۱ تا ۲۰ باشد" },
        { status: 400 }
      );
    }

    // بررسی وجود کافه
    const cafe = await prisma.cafe.findUnique({ where: { id: cafeId } });
    if (!cafe) {
      return NextResponse.json(
        { error: "کافه مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    // تولید کد پیگیری یکتا (در صورت تکراری بودن دوباره تولید می‌کنیم)
    let trackingCode = generateTrackingCode();
    let attempts = 0;
    while (attempts < 5) {
      const exists = await prisma.reservation.findUnique({
        where: { trackingCode },
        select: { id: true },
      });
      if (!exists) break;
      trackingCode = generateTrackingCode();
      attempts++;
    }

    const reservation = await prisma.reservation.create({
      data: {
        trackingCode,
        userId: user.id,
        cafeId,
        date,
        time,
        guests: guestsNum,
        status: "pending",
        note: note?.trim() || null,
      },
      include: {
        cafe: { select: { name: true } },
      },
    });

    return NextResponse.json(
      {
        success: true,
        id: reservation.id,
        trackingCode: reservation.trackingCode,
        date: reservation.date,
        time: reservation.time,
        guests: reservation.guests,
        status: reservation.status,
        cafeName: reservation.cafe.name,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create reservation error:", error);
    return NextResponse.json(
      { error: "خطا در ثبت رزرو" },
      { status: 500 }
    );
  }
}
