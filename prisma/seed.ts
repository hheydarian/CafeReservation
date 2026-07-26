import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// داده‌های اولیه کافه‌ها با مختصات واقعی تهران و اصفهان
const cafes = [
  {
    name: "کافه ولنجک",
    description:
      "کافه‌ای دنج با منظره کوه دماوند، مناسب برای دورهمی‌های دوستانه و کار با لپ‌تاپ. قهوه تخصصی و دسرهای خانگی.",
    address: "تهران، شهرک غرب، بلوار ولنجک، نبش کوچه گلستان",
    district: "شهرک غرب",
    phone: "02122334455",
    lat: 35.7762,
    lng: 51.3728,
    image:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&q=80",
    menu:
      "اسپرسو - 45,000 تومان\nکاپوچینو - 55,000 تومان\nلاته - 60,000 تومان\nکیک شکلاتی - 75,000 تومان\nچیزکیک - 85,000 تومان\nنوشیدنی سرد - 70,000 تومان",
    tablesCount: 12,
    openTime: "09:00",
    closeTime: "23:00",
    rating: 4.6,
  },
  {
    name: "رستوران سنتی الهیه",
    description:
      "رستوران سنتی با غذاهای اصیل ایرانی، محیطی لوکس و دکوراسیون سنلی. مناسب برای غذاهای کاری و خانوادگی.",
    address: "تهران، الهیه، خیابان فرشته، پلاک ۲۰",
    district: "الهیه",
    phone: "02122223333",
    lat: 35.8024,
    lng: 51.4268,
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
    menu:
      "چلوکباب کوبیده - 280,000 تومان\nچلوکباب برگ - 320,000 تومان\nقورمه سبزی - 260,000 تومان\nقورمه سبزی - 260,000 تومان\nزرشک پلو با مرغ - 240,000 تومان\nخورشت قیمه - 250,000 تومان\nدوغ محلی - 35,000 تومان\nشیرینی سنتی - 60,000 تومان",
    tablesCount: 20,
    openTime: "12:00",
    closeTime: "23:30",
    rating: 4.8,
  },
  {
    name: "کافه‌گالری تجریش",
    description:
      "ترکیبی از کافه و گالری هنر معاصر، با محیطی هنری و آرامش‌بخش. مناسب برای هنردوستان و دورهمی‌های فرهنگی.",
    address: "تهران، تجریش، میدان تجریش، خیابان شریعتی",
    district: "تجریش",
    phone: "02123445566",
    lat: 35.8068,
    lng: 51.4335,
    image:
      "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800&q=80",
    menu:
      "موکا - 65,000 تومان\nآیس آمریکانو - 55,000 تومان\nباتر میک - 70,000 تومان\nکیک هویج - 80,000 تومان\nپنکیک - 110,000 تومان\nاسموتی توت‌فرنگی - 95,000 تومان",
    tablesCount: 8,
    openTime: "10:00",
    closeTime: "22:00",
    rating: 4.4,
  },
  {
    name: "کافه تهرانپارس",
    description:
      "کافه‌ای خانوادگی با فضای باز و تراس، مناسب برای خانواده‌ها. صبحانه‌های کامل و نوشیدنی‌های متنوع.",
    address: "تهران، تهرانپارس، خیابان پروین، نبش بوستان هفتم",
    district: "تهرانپارس",
    phone: "02177889900",
    lat: 35.7319,
    lng: 51.5483,
    image:
      "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=800&q=80",
    menu:
      "صبحانه کامل - 180,000 تومان\nاملت قارچ - 120,000 تومان\nچای دمی - 30,000 تومان\nکاکائو - 60,000 تومان\nکروسان - 55,000 تومان\nآبمیوه طبیعی - 85,000 تومان",
    tablesCount: 15,
    openTime: "08:00",
    closeTime: "23:00",
    rating: 4.3,
  },
  {
    name: "کافه سنتی اصفهان",
    description:
      "کافه‌ای با معماری سنتی ایرانی در دل اصفهان، با چایزارخانه و قلیان. مناسب برای تجربه فضای اصیل ایرانی.",
    address: "اصفهان، خیابان چهارباغ بالا، روبروی فرشادی",
    district: "چهارباغ",
    phone: "03166778899",
    lat: 32.6499,
    lng: 51.668,
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
    menu:
      "چای مخصوص - 40,000 تومان\nشربت سکنجبین - 50,000 تومان\nفالوده - 70,000 تومان\nبستنی سنتی - 65,000 تومان\nکیک خرما - 90,000 تومان\nنوشیدنی گرم مخلوط - 75,000 تومان",
    tablesCount: 10,
    openTime: "10:00",
    closeTime: "24:00",
    rating: 4.7,
  },
];

async function main() {
  console.log("🌱 شروع seed دیتابیس...");

  // پاکسازی داده‌های قبلی
  await prisma.reservation.deleteMany();
  await prisma.otpCode.deleteMany();
  await prisma.cafe.deleteMany();
  await prisma.user.deleteMany();

  // ایجاد یک کاربر ادمین نمونه
  const adminUser = await prisma.user.create({
    data: {
      phone: "09120000000",
      name: "مدیر سیستم",
      role: "admin",
    },
  });

  console.log(`✅ کاربر ادمین ایجاد شد: ${adminUser.phone}`);

  // ایجاد کافه‌ها
  for (const cafe of cafes) {
    const created = await prisma.cafe.create({ data: cafe });
    console.log(`✅ کافه ایجاد شد: ${created.name}`);
  }

  console.log("\n🎉 seed با موفقیت کامل شد!");
  console.log(`   مجموع: ${cafes.length} کافه و ۱ کاربر ادمین`);
}

main()
  .catch((e) => {
    console.error("❌ خطا در seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
