"use client";

import { useEffect, useRef, useState } from "react";
import {
  X,
  Phone,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { useToast } from "./Toast";
import { toEnglishDigits, toPersianDigits } from "@/lib/utils";
import { isValidPhoneClient } from "@/lib/phoneUtils";

type OtpModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

type Phase = "phone" | "otp" | "name";

export default function OtpModal({ isOpen, onClose }: OtpModalProps) {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [phase, setPhase] = useState<Phase>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState(["", "", "", ""]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [isNewUser, setIsNewUser] = useState(false);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // اضافه/حذف کلاس modal-open به body
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("modal-open");
    } else {
      document.body.classList.remove("modal-open");
    }
    return () => document.body.classList.remove("modal-open");
  }, [isOpen]);

  // ریست کردن حالت هنگام بستن مودال
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setPhase("phone");
        setPhone("");
        setCode(["", "", "", ""]);
        setName("");
        setResendCountdown(0);
        setLoading(false);
      }, 200);
    }
  }, [isOpen]);

  // شمارش معکوس برای ارسال مجدد کد
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown((v) => v - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  if (!isOpen) return null;

  // ===== مرحله ۱: ارسال شماره موبایل =====
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedPhone = toEnglishDigits(phone).replace(/\s/g, "");

    if (!isValidPhoneClient(normalizedPhone)) {
      showToast("شماره موبایل معتبر نیست. مثال: ۰۹۱۲۳۴۵۶۷۸۹", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "send",
          phone: normalizedPhone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "ارسال کد ناموفق بود", "error");
        return;
      }

      // نمایش کد برای تست (در پروژه واقعی پیامک ارسال می‌شود)
      showToast(`کد تایید شما: ${data.code} (برای تست نمایش داده شد)`, "info");
      setResendCountdown(60);
      setPhase("otp");

      // فوکوس روی اولین اینپوت کد
      setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
    } catch {
      showToast("خطای شبکه. دوباره تلاش کنید.", "error");
    } finally {
      setLoading(false);
    }
  };

  // ===== مرحله ۲: تایید کد OTP =====
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = code.join("");

    if (fullCode.length !== 4) {
      showToast("کد ۴ رقمی را کامل وارد کنید", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "verify",
          phone: toEnglishDigits(phone).replace(/\s/g, ""),
          code: fullCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "کد تایید اشتباه است", "error");
        return;
      }

      if (data.needsName) {
        // کاربر جدید است، باید نام را وارد کند
        setIsNewUser(true);
        setPhase("name");
      } else {
        // کاربر قبلی، ورود مستقیم
        login(data.user);
        showToast("ورود موفقیت‌آمیز بود! خوش آمدید.", "success");
        onClose();
      }
    } catch {
      showToast("خطای شبکه. دوباره تلاش کنید.", "error");
    } finally {
      setLoading(false);
    }
  };

  // ===== مرحله ۳: ثبت نام کاربر جدید =====
  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (name.trim().length < 2) {
      showToast("نام خود را به درستی وارد کنید", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "complete",
          phone: toEnglishDigits(phone).replace(/\s/g, ""),
          name: name.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "ثبت‌نام ناموفق بود", "error");
        return;
      }

      login(data.user);
      showToast("ثبت‌نام موفقیت‌آمیز بود! خوش آمدید.", "success");
      onClose();
    } catch {
      showToast("خطای شبکه. دوباره تلاش کنید.", "error");
    } finally {
      setLoading(false);
    }
  };

  // ===== مدیریت ورود کد =====
  const handleCodeChange = (index: number, value: string) => {
    const digit = toEnglishDigits(value).replace(/[^0-9]/g, "").slice(-1);

    setCode((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });

    // حرکت به اینپوت بعدی
    if (digit && index < 3) {
      otpInputRefs.current[index + 1]?.focus();
    }

    // ارسال خودکار وقتی همه ۴ رقم وارد شد
    if (digit && index === 3) {
      // مقدار نهایی کد را محاسبه می‌کنیم
      setCode((prev) => {
        const final = [...prev];
        final[index] = digit;
        return final;
      });
    }
  };

  const handleCodeKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleCodePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = toEnglishDigits(e.clipboardData.getData("text")).replace(
      /[^0-9]/g,
      ""
    );
    if (pasted.length >= 4) {
      setCode(pasted.slice(0, 4).split(""));
      otpInputRefs.current[3]?.focus();
    }
  };

  // ===== ارسال مجدد کد =====
  const handleResend = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "send",
          phone: toEnglishDigits(phone).replace(/\s/g, ""),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`کد جدید: ${data.code}`, "info");
        setResendCountdown(60);
      } else {
        showToast(data.error || "خطا در ارسال مجدد", "error");
      }
    } catch {
      showToast("خطای شبکه", "error");
    } finally {
      setLoading(false);
    }
  };

  const renderPhoneStep = () => (
    <form onSubmit={handleSendOtp} className="space-y-5">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg">
          <Smartphone className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-stone-800">ورود / ثبت‌نام</h2>
        <p className="mt-1 text-sm text-stone-500">
          شماره موبایل خود را وارد کنید تا کد تایید برایتان ارسال شود
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-stone-700">
          شماره موبایل
        </label>
        <div className="relative">
          <Phone className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
          <input
            type="tel"
            inputMode="numeric"
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09123456789"
            className="input-field pr-12 text-left"
            maxLength={11}
            autoFocus
          />
        </div>
        <p className="mt-2 text-xs text-stone-400">
          برای تست می‌توانید از شماره ۰۹۱۲۰۰۰۰۰۰۰ (مدیر) استفاده کنید
        </p>
      </div>

      <button
        type="submit"
        disabled={loading || phone.length < 11}
        className="btn-primary w-full"
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            ارسال کد تایید
            <ArrowLeft className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );

  const renderOtpStep = () => (
    <form onSubmit={handleVerifyOtp} className="space-y-5">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-accent-700 text-white shadow-lg">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-stone-800">تایید شماره موبایل</h2>
        <p className="mt-1 text-sm text-stone-500">
          کد ۴ رقمی ارسال شده به شماره زیر را وارد کنید
        </p>
        <p className="mt-1 text-sm font-semibold text-stone-700" dir="ltr">
          {toPersianDigits(toEnglishDigits(phone).replace(/\s/g, ""))}
        </p>
      </div>

      <div>
        <label className="mb-2 block text-center text-sm font-medium text-stone-700">
          کد تایید
        </label>
        <div className="flex justify-center gap-3" dir="ltr">
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                otpInputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
              onKeyDown={(e) => handleCodeKeyDown(index, e)}
              onPaste={handleCodePaste}
              className="h-14 w-14 rounded-2xl border-2 border-stone-200 bg-white text-center text-2xl font-bold text-stone-800 outline-none transition-all focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
            />
          ))}
        </div>
      </div>

      <div className="text-center">
        {resendCountdown > 0 ? (
          <p className="text-sm text-stone-400">
            ارسال مجدد کد تا {toPersianDigits(resendCountdown)} ثانیه دیگر
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            ارسال مجدد کد
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={loading || code.join("").length !== 4}
        className="btn-primary w-full"
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            <ShieldCheck className="h-5 w-5" />
            تایید و ورود
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => setPhase("phone")}
        className="flex w-full items-center justify-center gap-1 text-sm text-stone-500 hover:text-stone-700"
      >
        <ArrowLeft className="h-4 w-4 rotate-180" />
        تغییر شماره موبایل
      </button>
    </form>
  );

  const renderNameStep = () => (
    <form onSubmit={handleCompleteProfile} className="space-y-5">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-accent-600 text-white shadow-lg">
          <Smartphone className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-stone-800">تکمیل ثبت‌نام</h2>
        <p className="mt-1 text-sm text-stone-500">
          خوش آمدید! لطفاً نام خود را وارد کنید تا حساب شما ساخته شود
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-stone-700">
          نام و نام خانوادگی
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="مثلاً: علی رضایی"
          className="input-field"
          autoFocus
        />
      </div>

      <button type="submit" disabled={loading || name.trim().length < 2} className="btn-primary w-full">
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            تکمیل ثبت‌نام
            <ArrowLeft className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      {/* پس‌زمینه تیره */}
      <div
        className="absolute inset-0 animate-fade-in bg-stone-900/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* محتوای مودال */}
      <div className="animate-scale-in relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <button
          onClick={onClose}
          className="absolute left-4 top-4 rounded-xl p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-600"
          aria-label="بستن"
        >
          <X className="h-5 w-5" />
        </button>

        {phase === "phone" && renderPhoneStep()}
        {phase === "otp" && renderOtpStep()}
        {phase === "name" && renderNameStep()}

        {isNewUser && phase === "name" && (
          <p className="mt-4 text-center text-xs text-stone-400">
            با ادامه، شما قوانین و حریم خصوصی سامانه را می‌پذیرید.
          </p>
        )}
      </div>
    </div>
  );
}
