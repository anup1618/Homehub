import { escapeHtml } from '../utils/sanitize.js';
import { buildGoogleMapsUrl, buildOpenStreetMapUrl } from '../services/mapService.js';

const mapInstances = new Map();

function destroyExisting(containerId) {
  const existing = mapInstances.get(containerId);
  if (existing) {
    existing.remove();
    mapInstances.delete(containerId);
  }
}

function createBrassIcon(L, label = '') {
  return L.divIcon({
    className: 'hh-map-pin',
    html: label
      ? `<div style="background:#C6A56E;color:#15120d;font-weight:600;font-size:10px;padding:3px 7px;border-radius:4px;border:1px solid #15120d;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.45);">${escapeHtml(label)}</div>`
      : `<div style="width:14px;height:14px;border-radius:50%;background:#C6A56E;border:2px solid #121110;box-shadow:0 0 0 4px rgba(198,165,110,0.28);"></div>`,
    iconSize: label ? [60, 24] : [14, 14],
    iconAnchor: label ? [30, 12] : [7, 7]
  });
}

function renderFallback(el, properties) {
  const links = properties.slice(0, 3).map(p => `
    <a href="${buildGoogleMapsUrl(p)}" target="_blank" rel="noopener noreferrer" class="text-xs text-secondary hover:underline">
      ${escapeHtml(p.title)} (${escapeHtml(p.city)})
    </a>
  `).join('<span class="text-gray-600 mx-2">&middot;</span>');

  el.innerHTML = `
    <div class="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-surface-high rounded-md border border-white/10">
      <span class="material-symbols-outlined text-3xl text-secondary mb-2">map</span>
      <p class="text-xs text-primary/90 mb-2">Interactive OpenStreetMap tiles are unavailable right now.</p>
      <div class="flex flex-wrap justify-center gap-1">${links}</div>
    </div>
  `;
}

/**
 * Renders a free interactive OpenStreetMap (Leaflet) map for one or more listings.
 */
export function mountPropertyMap(containerId, properties, { zoom = 14, onSelectProperty = null } = {}) {
  const el = document.getElementById(containerId);
  if (!el) return;

  destroyExisting(containerId);

  const valid = (properties || []).filter(
    p => typeof p?.latitude === 'number' && typeof p?.longitude === 'number'
  );
  if (valid.length === 0) {
    renderFallback(el, properties || []);
    return;
  }

  const L = window.L;
  if (!L) {
    renderFallback(el, valid);
    return;
  }

  try {
    const center = [valid[0].latitude, valid[0].longitude];
    const map = L.map(el, {
      center,
      zoom,
      scrollWheelZoom: false
    });

    // Free OpenStreetMap tiles (no API key required)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);

    const bounds = [];
    for (const p of valid) {
      const priceShort = p.price ? `$${(Number(p.price) / 1_000_000).toFixed(1)}M` : '';
      const marker = L.marker([p.latitude, p.longitude], {
        icon: createBrassIcon(L, valid.length > 1 ? priceShort : '')
      }).addTo(map);

      const gUrl = buildGoogleMapsUrl(p);
      const osmUrl = buildOpenStreetMapUrl(p);

      const popupHtml = `
        <div style="font-family:Montserrat,sans-serif;min-width:190px;color:#171512;">
          <strong style="display:block;font-size:12px;margin-bottom:2px;">${escapeHtml(p.title)}</strong>
          <span style="display:block;font-size:11px;color:#555;margin-bottom:4px;">${escapeHtml(p.priceFormatted || '')} · ${escapeHtml(p.city || '')}</span>
          <div style="display:flex;gap:8px;font-size:10px;font-weight:600;text-transform:uppercase;">
            ${onSelectProperty ? `<a href="#" data-map-prop-id="${escapeHtml(p.id)}" style="color:#8f7242;">View</a>` : ''}
            <a href="${gUrl}" target="_blank" rel="noopener noreferrer" style="color:#1a73e8;">Google Maps</a>
            <a href="${osmUrl}" target="_blank" rel="noopener noreferrer" style="color:#2d6a4f;">OSM</a>
          </div>
        </div>
      `;
      marker.bindPopup(popupHtml);

      if (onSelectProperty) {
        marker.on('popupopen', () => {
          const link = document.querySelector(`[data-map-prop-id="${p.id}"]`);
          if (link) {
            link.addEventListener('click', ev => {
              ev.preventDefault();
              onSelectProperty(p.id);
            });
          }
        });
      }

      bounds.push([p.latitude, p.longitude]);
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36] });
    }

    mapInstances.set(containerId, map);
    setTimeout(() => map.invalidateSize(), 150);
  } catch {
    renderFallback(el, valid);
  }
}
