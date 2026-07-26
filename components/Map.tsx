"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import Link from "next/link";
import { Star, MapPin } from "lucide-react";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "@/lib/mockData";
import { createCafeMarkerIcon, fixLeafletDefaultIcon } from "./PublicMarkerIcon";
import { toPersianDigits } from "@/lib/utils";

export type MapCafe = {
  id: string;
  name: string;
  address: string;
  district?: string | null;
  lat: number;
  lng: number;
  rating?: number;
  image?: string | null;
};

type MapProps = {
  cafes: MapCafe[];
  activeCafeId?: string | null;
  onMarkerClick?: (id: string) => void;
  height?: string;
  center?: [number, number];
  zoom?: number;
};

// کامپوننت داخلی برای حرکت دادن نقشه به مارکر فعال
function FlyToActive({
  activeCafe,
}: {
  activeCafe: MapCafe | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (activeCafe) {
      map.flyTo([activeCafe.lat, activeCafe.lng], 15, {
        duration: 1.2,
      });
    }
  }, [activeCafe, map]);
  return null;
}

export default function MapView({
  cafes,
  activeCafeId,
  onMarkerClick,
  height = "500px",
  center = DEFAULT_MAP_CENTER,
  zoom = DEFAULT_MAP_ZOOM,
}: MapProps) {
  // رفع آیکون پیش‌فرض Leaflet
  useEffect(() => {
    fixLeafletDefaultIcon();
  }, []);

  const activeCafe = cafes.find((c) => c.id === activeCafeId) ?? null;

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-stone-200 shadow-card"
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
        attributionControl={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {cafes.map((cafe) => (
          <Marker
            key={cafe.id}
            position={[cafe.lat, cafe.lng]}
            icon={createCafeMarkerIcon(cafe.id === activeCafeId)}
            eventHandlers={{
              click: () => onMarkerClick?.(cafe.id),
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                {cafe.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cafe.image}
                    alt={cafe.name}
                    className="mb-2 h-24 w-full rounded-lg object-cover"
                  />
                )}
                <h3 className="mb-1 font-bold text-stone-800">{cafe.name}</h3>
                {typeof cafe.rating === "number" && (
                  <div className="mb-1.5 flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-semibold text-stone-700">
                      {toPersianDigits(cafe.rating.toFixed(1))}
                    </span>
                  </div>
                )}
                <p className="mb-2 flex items-start gap-1 text-xs text-stone-500">
                  <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{cafe.address}</span>
                </p>
                <Link
                  href={`/cafes/${cafe.id}`}
                  className="mt-1 block rounded-lg bg-primary-600 py-1.5 text-center text-xs font-medium text-white transition-colors hover:bg-primary-700"
                >
                  مشاهده و رزرو
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}

        <FlyToActive activeCafe={activeCafe} />
      </MapContainer>
    </div>
  );
}
