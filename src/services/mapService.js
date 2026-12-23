/**
 * Free, open-source map & location utilities.
 * Uses OpenStreetMap Nominatim (geocoding), Overpass API (nearby POIs),
 * and zero-key Google Maps / OpenStreetMap deep links.
 */

export function buildGoogleMapsUrl(prop) {
  if (prop?.googleMapsUrl) return prop.googleMapsUrl;
  if (typeof prop?.latitude === 'number' && typeof prop?.longitude === 'number') {
    return `https://www.google.com/maps/search/?api=1&query=${prop.latitude},${prop.longitude}`;
  }
  const q = encodeURIComponent(prop?.location || prop?.city || '');
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function buildGoogleMapsDirectionsUrl(prop) {
  if (typeof prop?.latitude === 'number' && typeof prop?.longitude === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${prop.latitude},${prop.longitude}`;
  }
  const q = encodeURIComponent(prop?.location || prop?.city || '');
  return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
}

export function buildOpenStreetMapUrl(prop) {
  if (prop?.openStreetMapUrl) return prop.openStreetMapUrl;
  if (typeof prop?.latitude === 'number' && typeof prop?.longitude === 'number') {
    return `https://www.openstreetmap.org/?mlat=${prop.latitude}&mlon=${prop.longitude}#map=15/${prop.latitude}/${prop.longitude}`;
  }
  const q = encodeURIComponent(prop?.location || prop?.city || '');
  return `https://www.openstreetmap.org/search?query=${q}`;
}

/**
 * Free address geocoding via OpenStreetMap Nominatim.
 * Returns { latitude, longitude, displayName } or null if unavailable.
 */
export async function geocodeAddress(query) {
  if (!query || !query.trim()) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query.trim())}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return {
      latitude: parseFloat(rows[0].lat),
      longitude: parseFloat(rows[0].lon),
      displayName: rows[0].display_name || query
    };
  } catch {
    clearTimeout(timer);
    return null;
  }
}

/**
 * Fetches nearby schools, parks, cafes, transit, and hospitals within radius
 * from the free OpenStreetMap Overpass API.
 */
export async function fetchNearbyPlaces(lat, lng, radiusMeters = 1500) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  const query = `
    [out:json][timeout:6];
    (
      node["amenity"~"school|hospital|restaurant|cafe"](around:${radiusMeters},${lat},${lng});
      node["leisure"="park"](around:${radiusMeters},${lat},${lng});
      node["public_transport"="station"](around:${radiusMeters},${lat},${lng});
    );
    out 12;
  `;
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    const seen = new Set();
    const items = [];
    for (const el of data.elements || []) {
      const name = el.tags?.name;
      if (!name || seen.has(name)) continue;
      seen.add(name);
      const rawCat = el.tags?.amenity || el.tags?.leisure || el.tags?.public_transport || 'place';
      const category = rawCat.charAt(0).toUpperCase() + rawCat.slice(1).replace('_', ' ');
      const km = haversineKm(lat, lng, el.lat, el.lon);
      items.push({
        name,
        category,
        distance: km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
      });
      if (items.length >= 8) break;
    }
    return items;
  } catch {
    clearTimeout(timer);
    return [];
  }
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = d => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
