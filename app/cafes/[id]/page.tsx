"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Phone,
  Clock,
  Star,
  Users,
  Utensils,
  Loader2,
  AlertCircle,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ReservationForm from "@/components/ReservationForm";
import OtpModal from "@/components/OtpModal";
import { toPersianDigits } from "@/lib/utils";

// بارگذاری نقشه با ssr:false
const MapView = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[350px] w-full items-center justify-center rounded-2xl border border-stone-200 bg-stone-100">
      <Loader2 className="h-6 w-6 animate-spin text-stone-400" />
    </div>
  ),
});

type CafeDetail = {
  id: string;
  name: string;
  description: string | null;
  address: string;
  district: string | null;
  phone: string | null;
  lat: number;
  lng: number;
  image: string | null;
  menu: string | null;
  tablesCount: number;
  openTime: string;
  closeTime: string;
  rating: number;
};

export default function CafeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [cafe, setCafe] = useState<CafeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    async function loadCafe() {
      try {
        const res = await fetch(`/api/cafes/${params.id}`);
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || "کافه یافت نشد");
          return;
        }
        const data = await res.json();
        setCafe(data.cafe);
      } catch {
        setError("خطا در دریافت اطلاعات کافه");
      } finally {
        setLoading(false);
      }
    }
    loadCafe();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar onLoginClick={() => setOtpOpen(true)} />
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
        </div>
        <OtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} />
      </div>
    );
  }

  if (error || !cafe) {
    return (
      <div className="min-h-screen">
        <Navbar onLoginClick={() => setOtpOpen(true)} />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
            <AlertCircle className="h-8 w-8 text-rose-500" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-stone-800">
            {error || "کافه یافت نشد"}
          </h2>
          <button
            onClick={() => router.push("/")}
            className="btn-primary mt-4"
          >
            بازگشت به صفحه اصلی
          </button>
        </div>
        <OtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} />
      </div>
    );
  }

  // آماده‌سازی آیتم‌های منو
  const menuItems = cafe.menu
    ? cafe.menu
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="min-h-screen">
      <Navbar onLoginClick={() => setOtpOpen(true)} />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* مسیر برگشت */}
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-primary-600"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت به لیست کافه‌ها
        </Link>

        {/* هدر کافه */}
        <div className="mb-6 overflow-hidden rounded-3xl bg-white shadow-card">
          <div className="relative h-64 w-full sm:h-80">
            {cafe.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cafe.image}
                alt={cafe.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-100 to-accent-100">
                <Utensils className="h-16 w-16 text-primary-400" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            <div className="absolute bottom-0 right-0 left-0 p-6 text-white">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {cafe.district && (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur">
                    {cafe.district}
                  </span>
                )}
                <span className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {toPersianDigits(cafe.rating.toFixed(1))}
                </span>
              </div>
              <h1 className="text-3xl font-bold drop-shadow-md sm:text-4xl">
                {cafe.name}
              </h1>
            </div>
          </div>
        </div>

        {/* محتوای اصلی */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* ستون چپ: اطلاعات */}
          <div className="space-y-6 lg:col-span-2">
            {/* توضیحات */}
            <div className="card p-6">
              <h2 className="mb-3 text-lg font-bold text-stone-800">
                درباره این کافه
              </h2>
              <p className="leading-relaxed text-stone-600">
                {cafe.description || "توضیحاتی برای این کافه ثبت نشده است."}
              </p>
            </div>

            {/* اطلاعات تماس */}
            <div className="card p-6">
              <h2 className="mb-4 text-lg font-bold text-stone-800">
                اطلاعات تماس و ساعات کاری
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-xl bg-stone-50 p-4">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                  <div>
                    <div className="text-xs text-stone-500">آدرس</div>
                    <div className="text-sm font-medium text-stone-800">
                      {cafe.address}
                    </div>
                  </div>
                </div>
                {cafe.phone && (
                  <div className="flex items-start gap-3 rounded-xl bg-stone-50 p-4">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                    <div>
                      <div className="text-xs text-stone-500">تلفن</div>
                      <div className="text-sm font-medium text-stone-800" dir="ltr">
                        {toPersianDigits(cafe.phone)}
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3 rounded-xl bg-stone-50 p-4">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                  <div>
                    <div className="text-xs text-stone-500">ساعات کاری</div>
                    <div className="text-sm font-medium text-stone-800" dir="ltr">
                      {toPersianDigits(cafe.openTime)} - {toPersianDigits(cafe.closeTime)}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-stone-50 p-4">
                  <Users className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                  <div>
                    <div className="text-xs text-stone-500">ظرفیت</div>
                    <div className="text-sm font-medium text-stone-800">
                      {toPersianDigits(cafe.tablesCount)} میز
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* منو */}
            {menuItems.length > 0 && (
              <div className="card p-6">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-800">
                  <Utensils className="h-5 w-5 text-primary-600" />
                  منوی کافه
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {menuItems.map((item, idx) => {
                    const parts = item.split(" - ");
                    const name = parts[0];
                    const price = parts[1];
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border border-stone-100 bg-stone-50 px-4 py-3"
                      >
                        <span className="text-sm font-medium text-stone-700">
                          {name}
                        </span>
                        {price && (
                          <span className="text-xs text-stone-500">
                            {toPersianDigits(price)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* نقشه */}
            <div className="card overflow-hidden p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-800">
                <MapPin className="h-5 w-5 text-primary-600" />
                موقعیت روی نقشه
              </h2>
              <MapView
                cafes={[
                  {
                    id: cafe.id,
                    name: cafe.name,
                    address: cafe.address,
                    district: cafe.district,
                    lat: cafe.lat,
                    lng: cafe.lng,
                    rating: cafe.rating,
                  },
                ]}
                activeCafeId={cafe.id}
                height="350px"
                center={[cafe.lat, cafe.lng]}
                zoom={14}
              />
            </div>
          </div>

          {/* ستون راست: فرم رزرو */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-20">
              <ReservationForm
                cafeId={cafe.id}
                cafeName={cafe.name}
                openTime={cafe.openTime}
                closeTime={cafe.closeTime}
                tablesCount={cafe.tablesCount}
                onLoginRequired={() => setOtpOpen(true)}
              />
            </div>
          </div>
        </div>
      </div>

      <OtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} />
    </div>
  );
}
