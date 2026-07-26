"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Calendar,
  Clock,
  Users,
  Ticket,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock3,
  Search,
  Filter,
  TrendingUp,
  CheckCheck,
  X as XIcon,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import OtpModal from "@/components/OtpModal";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/Toast";
import {
  toPersianDigits,
  getStatusLabel,
  getStatusColor,
  cn,
} from "@/lib/utils";

type Reservation = {
  id: string;
  trackingCode: string;
  date: string;
  time: string;
  guests: number;
  status: string;
  note: string | null;
  createdAt: string;
  cafe: { id: string; name: string; district: string | null };
  user: { id: string; name: string | null; phone: string };
};

type CafeOption = { id: string; name: string };

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const { showToast } = useToast();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [cafes, setCafes] = useState<CafeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCafeId, setFilterCafeId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [otpOpen, setOtpOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // دریافت لیست کافه‌ها برای فیلتر
  useEffect(() => {
    async function loadCafes() {
      try {
        const res = await fetch("/api/cafes");
        if (res.ok) {
          const data = await res.json();
          setCafes(
            (data.cafes || []).map((c: { id: string; name: string }) => ({
              id: c.id,
              name: c.name,
            }))
          );
        }
      } catch {
        // خطای غیر بحرانی
      }
    }
    loadCafes();
  }, []);

  // دریافت لیست رزروها
  const loadReservations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reservations");
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "خطا در دریافت رزروها", "error");
        return;
      }
      const data = await res.json();
      setReservations(data.reservations || []);
    } catch {
      showToast("خطای شبکه در دریافت رزروها", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!isLoading && user) {
      loadReservations();
    }
  }, [isLoading, user, loadReservations]);

  // تغییر وضعیت رزرو
  const handleUpdateStatus = async (
    id: string,
    status: "pending" | "confirmed" | "cancelled"
  ) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "تغییر وضعیت ناموفق بود", "error");
        return;
      }

      // به‌روزرسانی محلی
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      showToast(`وضعیت رزرو به «${getStatusLabel(status)}» تغییر یافت`, "success");
    } catch {
      showToast("خطای شبکه", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  // فیلتر رزروها
  const filteredReservations = reservations.filter((r) => {
    if (filterCafeId !== "all" && r.cafe.id !== filterCafeId) return false;
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        r.trackingCode.toLowerCase().includes(q) ||
        r.user.phone.includes(q) ||
        (r.user.name || "").toLowerCase().includes(q) ||
        r.cafe.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // آمار
  const stats = {
    total: reservations.length,
    pending: reservations.filter((r) => r.status === "pending").length,
    confirmed: reservations.filter((r) => r.status === "confirmed").length,
    cancelled: reservations.filter((r) => r.status === "cancelled").length,
  };

  // نمایش لودینگ اولیه
  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navbar onLoginClick={() => setOtpOpen(true)} />
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
        </div>
      </div>
    );
  }

  // اگر کاربر وارد نشده
  if (!user) {
    return (
      <div className="min-h-screen">
        <Navbar onLoginClick={() => setOtpOpen(true)} />
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-100">
            <LayoutDashboard className="h-10 w-10 text-primary-600" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-stone-800">
            برای دسترسی به پنل مدیریت باید وارد شوید
          </h1>
          <p className="mb-6 text-stone-500">
            با ورود به حساب کاربری می‌توانید رزروهای خود را مشاهده و مدیریت کنید.
          </p>
          <button onClick={() => setOtpOpen(true)} className="btn-primary">
            ورود / ثبت‌نام
          </button>
        </div>
        <OtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar onLoginClick={() => setOtpOpen(true)} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* هدر صفحه */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-stone-800">
              <LayoutDashboard className="h-6 w-6 text-primary-600" />
              پنل مدیریت رزروها
            </h1>
            <p className="mt-1 text-sm text-stone-500">
              {user.role === "admin"
                ? "نمای کلی تمام رزروهای ثبت شده در سامانه"
                : "مدیریت رزروهای شما"}
            </p>
          </div>
          <button
            onClick={loadReservations}
            disabled={loading}
            className="btn-secondary text-sm"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <TrendingUp className="h-4 w-4" />
            )}
            بروزرسانی
          </button>
        </div>

        {/* آمار */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="کل رزروها"
            value={stats.total}
            icon={<LayoutDashboard className="h-5 w-5" />}
            color="bg-sky-50 text-sky-600"
          />
          <StatCard
            label="در انتظار"
            value={stats.pending}
            icon={<Clock3 className="h-5 w-5" />}
            color="bg-amber-50 text-amber-600"
          />
          <StatCard
            label="تایید شده"
            value={stats.confirmed}
            icon={<CheckCircle2 className="h-5 w-5" />}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            label="لغو شده"
            value={stats.cancelled}
            icon={<XCircle className="h-5 w-5" />}
            color="bg-rose-50 text-rose-600"
          />
        </div>

        {/* فیلترها */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {/* جستجو */}
          <div className="relative">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو بر اساس کد، نام یا تلفن..."
              className="input-field pr-10 text-sm"
            />
          </div>

          {/* فیلتر کافه */}
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 pointer-events-none" />
            <select
              value={filterCafeId}
              onChange={(e) => setFilterCafeId(e.target.value)}
              className="input-field cursor-pointer appearance-none pr-10 text-sm"
            >
              <option value="all">همه کافه‌ها</option>
              {cafes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* فیلتر وضعیت */}
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 pointer-events-none" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field cursor-pointer appearance-none pr-10 text-sm"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="pending">در انتظار</option>
              <option value="confirmed">تایید شده</option>
              <option value="cancelled">لغو شده</option>
            </select>
          </div>
        </div>

        {/* جدول رزروها */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
            </div>
          ) : filteredReservations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
                <Calendar className="h-8 w-8 text-stone-400" />
              </div>
              <h3 className="mb-1 text-lg font-bold text-stone-700">
                رزروی یافت نشد
              </h3>
              <p className="text-sm text-stone-500">
                هنوز رزروی ثبت نشده یا با فیلترهای انتخابی همخوانی ندارد.
              </p>
              <Link href="/" className="btn-primary mt-4">
                رزرو جدید
              </Link>
            </div>
          ) : (
            <>
              {/* جدول دسکتاپ */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-right">
                  <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">کد پیگیری</th>
                      <th className="px-4 py-3 font-medium">کافه</th>
                      <th className="px-4 py-3 font-medium">کاربر</th>
                      <th className="px-4 py-3 font-medium">تاریخ</th>
                      <th className="px-4 py-3 font-medium">ساعت</th>
                      <th className="px-4 py-3 font-medium">نفرات</th>
                      <th className="px-4 py-3 font-medium">وضعیت</th>
                      <th className="px-4 py-3 font-medium">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredReservations.map((r) => {
                      const colors = getStatusColor(r.status);
                      return (
                        <tr
                          key={r.id}
                          className="text-sm transition-colors hover:bg-stone-50"
                        >
                          <td className="px-4 py-3">
                            <span
                              className="font-mono text-xs font-bold text-primary-700"
                              dir="ltr"
                            >
                              {r.trackingCode}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <Link
                              href={`/cafes/${r.cafe.id}`}
                              className="font-medium text-stone-800 hover:text-primary-600"
                            >
                              {r.cafe.name}
                            </Link>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-stone-700">
                              {r.user.name || "بدون نام"}
                            </div>
                            <div className="text-xs text-stone-400" dir="ltr">
                              {toPersianDigits(r.user.phone)}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-stone-600" dir="ltr">
                            {toPersianDigits(r.date)}
                          </td>
                          <td className="px-4 py-3 text-stone-600" dir="ltr">
                            {toPersianDigits(r.time)}
                          </td>
                          <td className="px-4 py-3 text-stone-600">
                            {toPersianDigits(r.guests)} نفر
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "badge",
                                colors.bg,
                                colors.text
                              )}
                            >
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 rounded-full",
                                  colors.dot
                                )}
                              />
                              {getStatusLabel(r.status)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() =>
                                  handleUpdateStatus(r.id, "confirmed")
                                }
                                disabled={
                                  updatingId === r.id ||
                                  r.status === "confirmed"
                                }
                                className="rounded-lg p-1.5 text-emerald-600 transition-colors hover:bg-emerald-50 disabled:opacity-30"
                                title="تایید"
                              >
                                {updatingId === r.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <CheckCheck className="h-4 w-4" />
                                )}
                              </button>
                              <button
                                onClick={() =>
                                  handleUpdateStatus(r.id, "cancelled")
                                }
                                disabled={
                                  updatingId === r.id ||
                                  r.status === "cancelled"
                                }
                                className="rounded-lg p-1.5 text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-30"
                                title="لغو"
                              >
                                <XIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() =>
                                  handleUpdateStatus(r.id, "pending")
                                }
                                disabled={
                                  updatingId === r.id ||
                                  r.status === "pending"
                                }
                                className="rounded-lg p-1.5 text-amber-600 transition-colors hover:bg-amber-50 disabled:opacity-30"
                                title="در انتظار"
                              >
                                <Clock3 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* کارت‌های موبایل */}
              <div className="divide-y divide-stone-100 md:hidden">
                {filteredReservations.map((r) => {
                  const colors = getStatusColor(r.status);
                  return (
                    <div key={r.id} className="p-4">
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/cafes/${r.cafe.id}`}
                            className="font-bold text-stone-800 hover:text-primary-600"
                          >
                            {r.cafe.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-stone-500">
                            <Ticket className="h-3 w-3" />
                            <span className="font-mono" dir="ltr">
                              {r.trackingCode}
                            </span>
                          </div>
                        </div>
                        <span className={cn("badge", colors.bg, colors.text)}>
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              colors.dot
                            )}
                          />
                          {getStatusLabel(r.status)}
                        </span>
                      </div>

                      <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="rounded-lg bg-stone-50 p-2">
                          <Calendar className="mx-auto mb-1 h-3.5 w-3.5 text-stone-400" />
                          <div className="text-stone-700" dir="ltr">
                            {toPersianDigits(r.date)}
                          </div>
                        </div>
                        <div className="rounded-lg bg-stone-50 p-2">
                          <Clock className="mx-auto mb-1 h-3.5 w-3.5 text-stone-400" />
                          <div className="text-stone-700" dir="ltr">
                            {toPersianDigits(r.time)}
                          </div>
                        </div>
                        <div className="rounded-lg bg-stone-50 p-2">
                          <Users className="mx-auto mb-1 h-3.5 w-3.5 text-stone-400" />
                          <div className="text-stone-700">
                            {toPersianDigits(r.guests)} نفر
                          </div>
                        </div>
                      </div>

                      <div className="mb-3 text-xs text-stone-500">
                        کاربر: {r.user.name || "بدون نام"} -{" "}
                        <span dir="ltr">{toPersianDigits(r.user.phone)}</span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateStatus(r.id, "confirmed")}
                          disabled={updatingId === r.id || r.status === "confirmed"}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 py-2 text-xs font-medium text-emerald-700 disabled:opacity-30"
                        >
                          {updatingId === r.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCheck className="h-3.5 w-3.5" />
                          )}
                          تایید
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(r.id, "cancelled")}
                          disabled={updatingId === r.id || r.status === "cancelled"}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-50 py-2 text-xs font-medium text-rose-700 disabled:opacity-30"
                        >
                          <XIcon className="h-3.5 w-3.5" />
                          لغو
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      <OtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} />
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", color)}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold text-stone-800">
          {toPersianDigits(value)}
        </div>
        <div className="text-xs text-stone-500">{label}</div>
      </div>
    </div>
  );
}
