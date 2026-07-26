"use client";

import Link from "next/link";
import { useState } from "react";
import { Coffee, LogOut, User as UserIcon, LayoutDashboard, Menu, X } from "lucide-react";
import { useAuth } from "./AuthContext";
import { cn } from "@/lib/utils";

type NavbarProps = {
  onLoginClick: () => void;
};

export default function Navbar({ onLoginClick }: NavbarProps) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* لوگو */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-md">
            <Coffee className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight text-stone-800">
              رزرو کافه
            </span>
            <span className="text-[10px] leading-tight text-stone-400">
              سامانه رزرو آنلاین
            </span>
          </div>
        </Link>

        {/* ناوبری دسکتاپ */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/"
            className="rounded-xl px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
          >
            نقشه و کافه‌ها
          </Link>
          {user && (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
            >
              <LayoutDashboard className="h-4 w-4" />
              پنل مدیریت
            </Link>
          )}
        </nav>

        {/* بخش کاربر */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white">
                  <UserIcon className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-stone-800">
                    {user.name || "کاربر"}
                  </span>
                  <span className="text-[10px] text-stone-500" dir="ltr">
                    {user.phone}
                  </span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-sm font-medium text-stone-600 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                title="خروج از حساب"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden lg:inline">خروج</span>
              </button>
            </div>
          ) : (
            <button onClick={onLoginClick} className="btn-primary text-sm">
              <UserIcon className="h-4 w-4" />
              ورود / ثبت‌نام
            </button>
          )}
        </div>

        {/* دکمه منوی موبایل */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-xl p-2 text-stone-600 transition-colors hover:bg-stone-100 md:hidden"
          aria-label="منو"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* منوی موبایل */}
      <div
        className={cn(
          "overflow-hidden border-t border-stone-200 bg-white md:hidden",
          menuOpen ? "max-h-96" : "max-h-0"
        )}
        style={{ transition: "max-height 0.3s ease" }}
      >
        <div className="space-y-1 px-4 py-3">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            نقشه و کافه‌ها
          </Link>
          {user && (
            <Link
              href="/dashboard"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              <LayoutDashboard className="h-4 w-4" />
              پنل مدیریت
            </Link>
          )}
          <div className="border-t border-stone-100 pt-3">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-4 py-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-600 text-white">
                    <UserIcon className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-stone-800">
                      {user.name || "کاربر"}
                    </span>
                    <span className="text-xs text-stone-500" dir="ltr">
                      {user.phone}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  خروج از حساب
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onLoginClick();
                }}
                className="btn-primary w-full text-sm"
              >
                ورود / ثبت‌نام
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
