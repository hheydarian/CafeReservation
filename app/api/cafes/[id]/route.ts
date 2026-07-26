import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET - دریافت جزئیات یک کافه با شناسه
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cafe = await prisma.cafe.findUnique({
      where: { id: params.id },
      include: {
        reservations: {
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            trackingCode: true,
            date: true,
            time: true,
            guests: true,
            status: true,
          },
        },
      },
    });

    if (!cafe) {
      return NextResponse.json(
        { error: "کافه مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json({ cafe });
  } catch (error) {
    console.error("Get cafe error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت اطلاعات کافه" },
      { status: 500 }
    );
  }
}
