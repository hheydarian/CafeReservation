"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Search, Map as MapIcon, List, Coffee, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import CafeCard, { type CafeCardData } from "@/components/CafeCard";
import OtpModal from "@/components/OtpModal";
import type { MapCafe } from "@/components/Map";
import { mockCafes } from "@/lib/mockData";
import { cn, toPersianDigits } from "@/lib/utils";

// بارگذاری نقشه با dynamic import و ssr:false برای جلوگیری از خطای SSR در Leaflet
const MapView = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] w-full items-center justify-center rounded-2xl border border-stone-200 bg-stone-100">
      <div className="flex flex-col items-center gap-2 text-stone-400">
        <MapIcon className="h-8 w-8 animate-pulse" />
        <span className="text-sm">در حال بارگذاری نقشه...</span>
      </div>
    </div>
  ),
});

type Cafe = {
  id: string;
  name: string;
  description?: string | null;
  address: string;
  district?: string | null;
  phone?: string | null;
  lat: number;
  lng: number;
  image?: string | null;
  menu?: string | null;
  tablesCount: number;
  openTime: string;
  closeTime: string;
  rating: number;
};

export default function HomePage() {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCafeId, setActiveCafeId] = useState<string | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);
  const [view, setView] = useState<"split" | "map" | "list">("split");

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // دریافت لیست کافه‌ها از API (با fallback به mock data)
  useEffect(() => {
    async function loadCafes() {
      try {
        const res = await fetch("/api/cafes");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.cafes) && data.cafes.length > 0) {
            setCafes(data.cafes);
            return;
          }
        }
        // در صورت نبود داده در دیتابیس، از mock استفاده می‌کنیم
        setCafes(mockCafes as unknown as Cafe[]);
      } catch {
        setCafes(mockCafes as unknown as Cafe[]);
      } finally {
        setLoading(false);
      }
    }
    loadCafes();
  }, []);

  // فیلتر کافه‌ها بر اساس جستجو
  const filteredCafes = useMemo(() => {
    if (!search.trim()) return cafes;
    const q = search.trim().toLowerCase();
    return cafes.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        (c.district || "").toLowerCase().includes(q)
    );
  }, [cafes, search]);

  // داده نقشه
  const mapCafes: MapCafe[] = useMemo(
    () =>
      filteredCafes.map((c) => ({
        id: c.id,
        name: c.name,
        address: c.address,
        district: c.district,
        lat: c.lat,
        lng: c.lng,
        rating: c.rating,
        image: c.image,
      })),
    [filteredCafes]
  );

  // اسکرول به کارت کافه فعال
  const handleMarkerClick = (id: string) => {
    setActiveCafeId(id);
    const el = cardRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar onLoginClick={() => setOtpOpen(true)} />

      {/* بخش هیرو */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-stone-50 to-accent-50">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute right-10 top-10 h-72 w-72 rounded-full bg-primary-200 blur-3xl" />
          <div className="absolute left-10 bottom-10 h-72 w-72 rounded-full bg-accent-200 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-medium text-primary-700 shadow-sm backdrop-blur">
              <Coffee className="h-4 w-4" />
              بیش از {toPersianDigits(cafes.length || 5)} کافه و رستوران
            </div>
            <h1 className="text-3xl font-bold leading-tight text-stone-800 sm:text-4xl lg:text-5xl">
              میز خود را در بهترین
              <span className="bg-gradient-to-l from-primary-600 to-accent-600 bg-clip-text text-transparent">
                {" "}کافه‌ها{" "}
              </span>
              رزرو کنید
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-stone-600 sm:text-lg">
              سامانه رزرو آنلاین کافه‌ها و رستوران‌های تهران و اصفهان. روی نقشه
              بگردید، کافه دلخواه‌تان را پیدا کنید و در چند ثانیه میز رزرو کنید.
            </p>

            {/* نوار جستجو */}
            <div className="mx-auto mt-8 max-w-2xl">
              <div className="relative">
                <Search className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجوی کافه، منطقه یا آدرس..."
                  className="w-full rounded-2xl border border-stone-200 bg-white/90 py-3.5 pr-12 pl-12 text-stone-800 shadow-lg outline-none backdrop-blur transition-all placeholder:text-stone-400 focus:border-primary-400 focus:ring-4 focus:ring-primary-100"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-stone-400 hover:bg-stone-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* بخش اصلی: نقشه + لیست */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* دکمه‌های تغییر نما */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-stone-800">
            کافه‌های موجود
            <span className="mr-2 text-sm font-normal text-stone-500">
              ({toPersianDigits(filteredCafes.length)} نتیجه)
            </span>
          </h2>
          <div className="flex items-center gap-1 rounded-xl bg-stone-100 p-1">
            <button
              onClick={() => setView("split")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                view === "split"
                  ? "bg-white text-stone-800 shadow-sm"
                  : "text-stone-500"
              )}
            >
              <List className="h-3.5 w-3.5" />
              لیست و نقشه
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                view === "list"
                  ? "bg-white text-stone-800 shadow-sm"
                  : "text-stone-500"
              )}
            >
              <List className="h-3.5 w-3.5" />
              لیست
            </button>
            <button
              onClick={() => setView("map")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                view === "map"
                  ? "bg-white text-stone-800 shadow-sm"
                  : "text-stone-500"
              )}
            >
              <MapIcon className="h-3.5 w-3.5" />
              نقشه
            </button>
          </div>
        </div>

        {/* محتوای نقشه و لیست */}
        {view === "split" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* ستون نقشه */}
            <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
              <MapView
                cafes={mapCafes}
                activeCafeId={activeCafeId}
                onMarkerClick={handleMarkerClick}
                height="100%"
              />
            </div>

            {/* ستون لیست */}
            <div className="space-y-4 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pl-2">
              {loading ? (
                <LoadingCards />
              ) : filteredCafes.length === 0 ? (
                <EmptyState />
              ) : (
                filteredCafes.map((cafe) => (
                  <div
                    key={cafe.id}
                    ref={(el) => {
                      cardRefs.current[cafe.id] = el;
                    }}
                  >
                    <CafeCard
                      cafe={cafe as CafeCardData}
                      isActive={cafe.id === activeCafeId}
                      onHover={() => setActiveCafeId(cafe.id)}
                      onLeave={() => {}}
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {view === "map" && (
          <MapView
            cafes={mapCafes}
            activeCafeId={activeCafeId}
            onMarkerClick={handleMarkerClick}
            height="70vh"
          />
        )}

        {view === "list" && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              <LoadingCards count={6} />
            ) : filteredCafes.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3">
                <EmptyState />
              </div>
            ) : (
              filteredCafes.map((cafe) => (
                <CafeCard
                  key={cafe.id}
                  cafe={cafe as CafeCardData}
                  isActive={cafe.id === activeCafeId}
                  onHover={() => setActiveCafeId(cafe.id)}
                  onLeave={() => {}}
                />
              ))
            )}
          </div>
        )}
      </section>

      {/* فوتر */}
      <footer className="mt-12 border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2 text-stone-600">
              <Coffee className="h-5 w-5 text-primary-600" />
              <span className="font-bold">رزرو کافه</span>
              <span className="text-sm text-stone-400">© ۱۴۰۳</span>
            </div>
            <p className="text-sm text-stone-400">
              پروژه پایانی مهندسی کامپیوتر - سامانه رزرو کافه و رستوران
            </p>
          </div>
        </div>
      </footer>

      <OtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} />
    </div>
  );
}

function LoadingCards({ count = 4 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
        >
          <div className="h-44 w-full animate-pulse bg-stone-200" />
          <div className="space-y-3 p-4">
            <div className="h-5 w-2/3 animate-pulse rounded bg-stone-200" />
            <div className="h-4 w-full animate-pulse rounded bg-stone-200" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-stone-200" />
          </div>
        </div>
      ))}
    </>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
        <Coffee className="h-8 w-8 text-stone-400" />
      </div>
      <h3 className="mb-1 text-lg font-bold text-stone-700">
        کافه‌ای یافت نشد
      </h3>
      <p className="text-sm text-stone-500">
        با جستجوی دیگری امتحان کنید یا فیلتر را پاک کنید.
      </p>
    </div>
  );
}
