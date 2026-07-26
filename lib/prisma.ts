import { PrismaClient } from "@prisma/client";

// در محیط توسعه از globalThis استفاده می‌کنیم تا هنگام Fast Refresh
// اتصال‌های مکرر و زیاد به دیتابیس ایجاد نشود.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
