"use client";

import Link from "next/link";
import { Star, MapPin, Clock, Users } from "lucide-react";
import { toPersianDigits } from "@/lib/utils";

export type CafeCardData = {
  id: string;
  name: string;
  description?: string | null;
  address: string;
  district?: string | null;
  image?: string | null;
  rating?: number;
  tablesCount?: number;
  openTime?: string;
  closeTime?: string;
};

type CafeCardProps = {
  cafe: CafeCardData;
  isActive?: boolean;
  onHover?: () => void;
  onLeave?: () => void;
};

export default function CafeCard({
  cafe,
  isActive = false,
  onHover,
  onLeave,
}: CafeCardProps) {
  return (
    <Link
      href={`/cafes/${cafe.id}`}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className={`card group block overflow-hidden transition-all ${
        isActive
          ? "ring-2 ring-primary-500 ring-offset-2"
          : "hover:-translate-y-1"
      }`}
    >
      {/* تصویر */}
      <div className="relative h-44 w-full overflow-hidden bg-stone-100">
        {cafe.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cafe.image}
            alt={cafe.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200">
            <span className="text-4xl">☕</span>
          </div>
        )}

        {/* امتیاز */}
        {typeof cafe.rating === "number" && (
          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 shadow-sm backdrop-blur">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-stone-800">
              {toPersianDigits(cafe.rating.toFixed(1))}
            </span>
          </div>
        )}

        {/* منطقه */}
        {cafe.district && (
          <div className="absolute bottom-3 right-3 rounded-full bg-stone-900/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            {cafe.district}
          </div>
        )}
      </div>

      {/* محتوا */}
      <div className="p-4">
        <h3 className="mb-1 text-lg font-bold text-stone-800 transition-colors group-hover:text-primary-700">
          {cafe.name}
        </h3>

        <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-stone-500">
          {cafe.description}
        </p>

        {/* آدرس */}
        <div className="mb-2 flex items-start gap-1.5 text-xs text-stone-500">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500" />
          <span className="line-clamp-1">{cafe.address}</span>
        </div>

        {/* اطلاعات پایین */}
        <div className="flex items-center gap-3 border-t border-stone-100 pt-3 text-xs text-stone-500">
          {cafe.openTime && cafe.closeTime && (
            <div className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <span dir="ltr">
                {toPersianDigits(cafe.openTime)} - {toPersianDigits(cafe.closeTime)}
              </span>
            </div>
          )}
          {typeof cafe.tablesCount === "number" && (
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              <span>{toPersianDigits(cafe.tablesCount)} میز</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
