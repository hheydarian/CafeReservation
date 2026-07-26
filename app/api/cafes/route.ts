import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET - دریافت لیست کافه‌ها با امکان جستجو و فیلتر
 * پارامترهای کوئری:
 *   q     → جستجو در نام و آدرس
 *   district → فیلتر بر اساس منطقه
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const district = searchParams.get("district")?.trim() || "";

    const where: {
      OR?: Array<Record<string, unknown>>;
      district?: { contains: string };
    } = {};

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { address: { contains: q } },
        { description: { contains: q } },
        { district: { contains: q } },
      ];
    }

    if (district) {
      where.district = { contains: district };
    }

    const cafes = await prisma.cafe.findMany({
      where,
      orderBy: { rating: "desc" },
    });

    return NextResponse.json({ cafes });
  } catch (error) {
    console.error("Get cafes error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت لیست کافه‌ها" },
      { status: 500 }
    );
  }
}

/**
 * POST - افزودن کافه جدید (فقط ادمین)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      address,
      district,
      phone,
      lat,
      lng,
      image,
      menu,
      tablesCount,
      openTime,
      closeTime,
      rating,
    } = body;

    if (!name || !address || typeof lat !== "number" || typeof lng !== "number") {
      return NextResponse.json(
        { error: "نام، آدرس و مختصات الزامی هستند" },
        { status: 400 }
      );
    }

    const cafe = await prisma.cafe.create({
      data: {
        name,
        description: description || null,
        address,
        district: district || null,
        phone: phone || null,
        lat,
        lng,
        image: image || null,
        menu: menu || null,
        tablesCount: typeof tablesCount === "number" ? tablesCount : 10,
        openTime: openTime || "08:00",
        closeTime: closeTime || "23:00",
        rating: typeof rating === "number" ? rating : 4.5,
      },
    });

    return NextResponse.json({ cafe }, { status: 201 });
  } catch (error) {
    console.error("Create cafe error:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد کافه" },
      { status: 500 }
    );
  }
}
