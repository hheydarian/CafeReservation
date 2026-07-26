import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthContext";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: "رزرو کافه | سامانه رزرو و مدیریت کافه‌ها و رستوران‌ها",
  description:
    "سامانه‌ای مدرن برای رزرو آنلاین میز در کافه‌ها و رستوران‌های تهران و اصفهان، همراه با نقشه تعاملی و احراز هویت پیامکی.",
  keywords: ["رزرو کافه", "رزرو رستوران", "نقشه کافه", "تهران", "رزرو میز"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className="font-vazir min-h-screen bg-stone-50 text-stone-800 antialiased">
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
