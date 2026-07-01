import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const parsePoint = (point: { length?: unknown; type?: unknown; coordinates?: unknown; y?: unknown; x?: unknown; lat?: unknown; lng?: unknown; toUpperCase?: unknown; includes?: unknown; split?: unknown }): [number, number] | null => {
  if (!point) return null;

  try {
    // Array format: [lat, lng]
    if (Array.isArray(point) && point.length >= 2) {
      const lat = Number(point[0]);
      const lng = Number(point[1]);
      if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
    }

    // GeoJSON Point format: { type: 'Point', coordinates: [lng, lat] }
    if (
      typeof point === "object" &&
      point.type === "Point" &&
      Array.isArray(point.coordinates) &&
      point.coordinates.length >= 2
    ) {
      const lng = Number(point.coordinates[0]);
      const lat = Number(point.coordinates[1]);
      if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
    }

    // PostGIS object format: { x: lng, y: lat }
    if (typeof point === "object" && "x" in point && "y" in point) {
      const lat = Number(point.y);
      const lng = Number(point.x);
      if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
    }

    // Standard object format: { lat: 12.3, lng: 45.6 }
    if (typeof point === "object" && "lat" in point && "lng" in point) {
      const lat = Number(point.lat);
      const lng = Number(point.lng);
      if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
    }

    // WKT Point string format: "POINT(lng lat)"
    if (typeof point === "string") {
      const upperPoint = point.toUpperCase();
      if (upperPoint.startsWith("POINT")) {
        const match = upperPoint.match(/\(([^)]+)\)/);
        if (match) {
          const coords = match[1].trim().split(/\s+/);
          if (coords.length >= 2) {
            const lng = Number(coords[0]);
            const lat = Number(coords[1]);
            if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
          }
        }
      }

      // Attempt generic comma separated parsing: "12.9716, 77.5946"
      if (point.includes(",")) {
        const parts = point.split(",");
        const lat = Number(parts[0].trim());
        const lng = Number(parts[1].trim());
        if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
      }
    }
  } catch (e) {
    console.error("Error parsing point:", e, point);
  }

  return null;
};
