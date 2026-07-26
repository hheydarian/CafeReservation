"use client";

import { useState } from "react";
import {
  Calendar,
  Clock,
  Users,
  StickyNote,
  Loader2,
  CheckCircle2,
  Ticket,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { useToast } from "./Toast";
import {
  toPersianDigits,
  getNext14DaysJalali,
  generateTimeSlots,
} from "@/lib/utils";

type ReservationFormProps = {
  cafeId: string;
  cafeName: string;
  openTime: string;
  closeTime: string;
  tablesCount: number;
  onLoginRequired?: () => void;
};

type ReservationResult = {
  trackingCode: string;
  date: string;
  time: string;
  guests: number;
};

export default function ReservationForm({
  cafeId,
  cafeName,
  openTime,
  closeTime,
  tablesCount,
  onLoginRequired,
}: ReservationFormProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReservationResult | null>(null);

  const dayOptions = getNext14DaysJalali();
  const timeSlots = generateTimeSlots(openTime, closeTime);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast("برای رزرو میز ابتدا باید وارد شوید", "error");
      onLoginRequired?.();
      return;
    }

    if (!date || !time) {
      showToast("لطفاً تاریخ و ساعت رزرو را انتخاب کنید", "error");
      return;
    }

    if (guests < 1 || guests > 20) {
      showToast("تعداد نفرات باید بین ۱ تا ۲۰ باشد", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cafeId,
          date,
          time,
          guests,
          note: note.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "ثبت رزرو ناموفق بود", "error");
        return;
      }

      setResult({
        trackingCode: data.trackingCode,
        date: data.date,
        time: data.time,
        guests: data.guests,
      });
      showToast("رزرو شما با موفقیت ثبت شد!", "success");
    } catch {
      showToast("خطای شبکه. دوباره تلاش کنید.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setDate("");
    setTime("");
    setGuests(2);
    setNote("");
  };

  // نمایش نتیجه موفق
  if (result) {
    return (
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 text-center text-white">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h3 className="text-xl font-bold">رزرو شما ثبت شد!</h3>
          <p className="mt-1 text-sm text-emerald-50">
            رزرو شما در «{cafeName}» با موفقیت ثبت شد و در وضعیت در انتظار قرار گرفت.
          </p>
        </div>

        <div className="space-y-4 p-6">
          {/* کد پیگیری */}
          <div className="rounded-2xl border-2 border-dashed border-primary-300 bg-primary-50 p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-1.5 text-xs font-medium text-primary-700">
              <Ticket className="h-4 w-4" />
              کد پیگیری رزرو
            </div>
            <div className="font-mono text-2xl font-bold tracking-wider text-primary-800" dir="ltr">
              {result.trackingCode}
            </div>
            <p className="mt-1 text-[11px] text-primary-600">
              این کد را برای پیگیری رزرو خود نگه دارید
            </p>
          </div>

          {/* جزئیات */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-stone-50 p-3">
              <Calendar className="mx-auto mb-1 h-5 w-5 text-stone-500" />
              <div className="text-[10px] text-stone-500">تاریخ</div>
              <div className="text-xs font-bold text-stone-700">{result.date}</div>
            </div>
            <div className="rounded-xl bg-stone-50 p-3">
              <Clock className="mx-auto mb-1 h-5 w-5 text-stone-500" />
              <div className="text-[10px] text-stone-500">ساعت</div>
              <div className="text-xs font-bold text-stone-700" dir="ltr">
                {toPersianDigits(result.time)}
              </div>
            </div>
            <div className="rounded-xl bg-stone-50 p-3">
              <Users className="mx-auto mb-1 h-5 w-5 text-stone-500" />
              <div className="text-[10px] text-stone-500">نفرات</div>
              <div className="text-xs font-bold text-stone-700">
                {toPersianDigits(result.guests)} نفر
              </div>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="btn-secondary w-full"
          >
            ثبت رزرو جدید
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="mb-5 flex items-center gap-2">
        <Calendar className="h-5 w-5 text-primary-600" />
        <h3 className="text-lg font-bold text-stone-800">رزرو میز</h3>
      </div>

      {!user && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            برای ثبت رزرو باید ابتدا وارد حساب کاربری خود شوید.
            {onLoginRequired && (
              <button
                onClick={onLoginRequired}
                className="mr-1 font-bold underline"
              >
                ورود / ثبت‌نام
              </button>
            )}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* تاریخ */}
        <div>
          <label className="mb-2 flex items-center gap-1.5 text-sm font-medium text-stone-700">
            <Calendar className="h-4 w-4 text-stone-400" />
            تاریخ رزرو
          </label>
          <select
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-field cursor-pointer"
            required
          >
            <option value="">انتخاب تاریخ...</option>
            {dayOptions.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </select>
        </div>

        {/* ساعت */}
        <div>
          <label className="mb-2 flex items-center gap-1.5 text-sm font-medium text-stone-700">
            <Clock className="h-4 w-4 text-stone-400" />
            ساعت رزرو
          </label>
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="input-field cursor-pointer"
            required
          >
            <option value="">انتخاب ساعت...</option>
            {timeSlots.map((slot) => (
              <option key={slot} value={slot}>
                {toPersianDigits(slot)}
              </option>
            ))}
          </select>
        </div>

        {/* تعداد نفرات */}
        <div>
          <label className="mb-2 flex items-center gap-1.5 text-sm font-medium text-stone-700">
            <Users className="h-4 w-4 text-stone-400" />
            تعداد نفرات
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-stone-300 text-xl font-bold text-stone-600 transition-colors hover:bg-stone-50"
            >
              −
            </button>
            <div className="flex-1 rounded-xl border border-stone-300 bg-stone-50 py-2.5 text-center text-lg font-bold text-stone-800">
              {toPersianDigits(guests)} نفر
            </div>
            <button
              type="button"
              onClick={() => setGuests((g) => Math.min(20, g + 1))}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-stone-300 text-xl font-bold text-stone-600 transition-colors hover:bg-stone-50"
            >
              +
            </button>
          </div>
        </div>

        {/* یادداشت */}
        <div>
          <label className="mb-2 flex items-center gap-1.5 text-sm font-medium text-stone-700">
            <StickyNote className="h-4 w-4 text-stone-400" />
            یادداشت (اختیاری)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثلاً: میز کنار پنجره، تولد، و..."
            rows={3}
            className="input-field resize-none"
            maxLength={200}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <CheckCircle2 className="h-5 w-5" />
              ثبت رزرو
            </>
          )}
        </button>
      </form>
    </div>
  );
}
