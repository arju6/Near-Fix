/**
 * Real-world location helper for NEAR-Fix
 * Provides browser GPS geolocation, reverse geocoding to real street/city names,
 * distance calculation (Haversine formula), and Google Maps navigation links.
 */

export function getCurrentPositionAsync(
  options = { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(
        new Error("Geolocation is not supported by your current browser."),
      );
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy),
        });
      },
      (err) => {
        let msg = "Failed to retrieve current location.";
        if (err.code === 1) {
          msg =
            "Location permission was denied. Please allow location access in your browser.";
        } else if (err.code === 2) {
          msg =
            "Location is currently unavailable. Please check your GPS/network.";
        } else if (err.code === 3) {
          msg = "Location request timed out. Please try again.";
        }
        reject(new Error(msg));
      },
      options,
    );
  });
}

/**
 * Reverse geocodes coordinates to a clean human-readable street/city string
 * Uses OpenStreetMap Nominatim reverse geocoder with graceful fallback.
 */
export async function reverseGeocode(latitude, longitude) {
  if (latitude == null || longitude == null) return "";
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const resp = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
      {
        headers: {
          "Accept-Language": "en",
          "User-Agent": "NearFix-LocationService/1.0",
        },
        signal: controller.signal,
      },
    );
    clearTimeout(timer);

    if (!resp.ok) throw new Error("Geocoding service unavailable");
    const data = await resp.json();
    if (data && data.address) {
      const a = data.address;
      const locality =
        a.suburb ||
        a.neighbourhood ||
        a.residential ||
        a.road ||
        a.village ||
        "";
      const city = a.city || a.town || a.county || a.state_district || "";
      const state = a.state || "";

      const parts = [locality, city, state].filter(Boolean);
      if (parts.length > 0) {
        return parts.join(", ");
      }
      if (data.display_name) {
        return data.display_name.split(",").slice(0, 3).join(", ").trim();
      }
    }
  } catch (err) {
    // Graceful fallback to coordinate label if reverse geocoding network fails
  }
  return `GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
}

/**
 * Calculates distance between two coordinates in kilometers (Haversine formula)
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const rad = (n) => (n * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rad(lat1)) *
      Math.cos(rad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((6371 * c).toFixed(1));
}

/**
 * Formats a distance in kilometers into a friendly human string
 */
export function formatDistance(distKm) {
  if (distKm == null || isNaN(distKm)) return null;
  if (distKm < 1) {
    return `${Math.round(distKm * 1000)} m away`;
  }
  return `${distKm.toFixed(1)} km away`;
}

/**
 * Returns a Google Maps directions URL for turn-by-turn navigation
 */
export function getDirectionsUrl(destLat, destLon, originLat, originLon) {
  if (destLat == null || destLon == null) return "#";
  if (originLat != null && originLon != null) {
    return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLon}&destination=${destLat},${destLon}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLon}`;
}

/**
 * Returns a Google Maps pin view URL
 */
export function getGoogleMapsPinUrl(lat, lon) {
  if (lat == null || lon == null) return "#";
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
}
