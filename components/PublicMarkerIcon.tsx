"use client";

import L from "leaflet";

// ساخت یک آیکون مارکر سفارشی برای کافه‌ها روی نقشه
// از SVG inline استفاده می‌کنیم تا به فایل تصویری خارجی نیاز نباشد
export function createCafeMarkerIcon(isActive = false): L.DivIcon {
  const color = isActive ? "#c97a1f" : "#a85f15";
  const size = isActive ? 44 : 38;
  const ringColor = isActive ? "rgba(201,122,31,0.3)" : "rgba(168,95,21,0.25)";

  const svg = `
    <div style="position: relative; width: ${size}px; height: ${size}px;">
      <div style="
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background: ${ringColor};
        animation: pulse 2s ease-in-out infinite;
      "></div>
      <svg
        width="${size}"
        height="${size}"
        viewBox="0 0 38 38"
        xmlns="http://www.w3.org/2000/svg"
        style="position: relative; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.25));"
      >
        <path
          d="M19 0C11.27 0 5 6.27 5 14c0 9.5 14 24 14 24s14-14.5 14-24C33 6.27 26.73 0 19 0z"
          fill="${color}"
          stroke="white"
          stroke-width="2"
        />
        <circle cx="19" cy="14" r="8" fill="white"/>
        <g transform="translate(12, 7.5)">
          <path d="M11 2H1a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7l3 2v-2a1 1 0 0 0 0-1V3a1 1 0 0 0-1-1z" fill="${color}"/>
          <path d="M3 5h6M3 7h6" stroke="white" stroke-width="0.8" stroke-linecap="round"/>
        </g>
      </svg>
    </div>
  `;

  return L.divIcon({
    html: svg,
    className: "custom-cafe-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 4],
  });
}

// آیکون مارکر پیش‌فرض Leaflet که برای import در Next.js نیاز به تنظیم دارد
export function fixLeafletDefaultIcon(): void {
  // در Leaflet 1.9.x مارکرهای پیش‌فرض مشکلی ندارند اما برای اطمینان
  // تنظیم می‌کنیم (در صورت استفاده از Marker بدون آیکون سفارشی)
  // از CDN برای تصاویر پیش‌فرض استفاده می‌کنیم
  delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })
    ._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}
