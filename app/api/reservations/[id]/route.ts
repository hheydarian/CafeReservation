import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const VALID_STATUSES = ["pending", "confirmed", "cancelled"];

/**
 * PATCH - تغییر وضعیت یک رزرو
 * فقط ادمین یا صاحب رزرو می‌توانند این کار را انجام دهند.
 */
export async function PATCH(request: NextRequest) {
  try {
    // استخراج id از URL به صورت دستی
    const url = new URL(request.url);
    const segments = url.pathname.split("/");
    const id = segments[segments.length - 1];

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "برای این عملیات باید وارد شوید" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { status } = body as { status?: string };

    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "وضعیت نامعتبر است. مقادیر مجاز: pending, confirmed, cancelled" },
        { status: 400 }
      );
    }

    // یافتن رزرو
    const reservation = await prisma.reservation.findUnique({
      where: { id },
    });

    if (!reservation) {
      return NextResponse.json(
        { error: "رزرو مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی دسترسی: ادمین یا صاحب رزرو
    const isAdmin = user.role === "admin";
    const isOwner = reservation.userId === user.id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "شما اجازه تغییر این رزرو را ندارید" },
        { status: 403 }
      );
    }

    // کاربر عادی فقط می‌تواند رزرو خود را لغو کند (نه تایید)
    if (!isAdmin && status === "confirmed") {
      return NextResponse.json(
        { error: "شما نمی‌توانید رزرو را تایید کنید. این کار بر عهده مدیریت است." },
        { status: 403 }
      );
    }

    const updated = await prisma.reservation.update({
      where: { id },
      data: { status },
      include: {
        cafe: { select: { name: true } },
        user: { select: { name: true, phone: true } },
      },
    });

    return NextResponse.json({
      success: true,
      reservation: updated,
    });
  } catch (error) {
    console.error("Update reservation error:", error);
    return NextResponse.json(
      { error: "خطا در بروزرسانی رزرو" },
      { status: 500 }
    );
  }
}

/**
 * DELETE - حذف رزرو (فقط ادمین)
 */
export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const segments = url.pathname.split("/");
    const id = segments[segments.length - 1];

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "برای این عملیات باید وارد شوید" },
        { status: 401 }
      );
    }

    const reservation = await prisma.reservation.findUnique({
      where: { id },
    });

    if (!reservation) {
      return NextResponse.json(
        { error: "رزرو مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    const isAdmin = user.role === "admin";
    const isOwner = reservation.userId === user.id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "شما اجازه حذف این رزرو را ندارید" },
        { status: 403 }
      );
    }

    await prisma.reservation.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete reservation error:", error);
    return NextResponse.json(
      { error: "خطا در حذف رزرو" },
      { status: 500 }
    );
  }
}
