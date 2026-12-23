import { store } from '../store.js';
import { escapeHtml } from '../utils/sanitize.js';
import { buildGoogleMapsUrl } from '../services/mapService.js';

export function renderCompareDrawer(container) {
  if (!container) return;

  let modalOpen = false;

  function render() {
    const ids = store.state.compareIds || [];
    if (ids.length === 0) {
      modalOpen = false;
      container.innerHTML = '';
      return;
    }

    const items = ids
      .map(id => store.state.properties.find(p => p.id === id))
      .filter(Boolean);

    const ppsf = p => p.sqft ? `$${Math.round(Number(p.price) / Number(p.sqft)).toLocaleString()}` : '—';

    container.innerHTML = `
      <!-- Subtle bottom comparison tray -->
      <div class="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[92vw] glass-panel-heavy border border-secondary/35 rounded-md px-4 py-2.5 shadow-2xl flex items-center gap-3">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-[10px] uppercase tracking-[0.16em] text-secondary font-medium shrink-0">Compare (${items.length}/3)</span>
          <div class="hidden sm:flex items-center gap-1.5">
            ${items.map(p => `
              <span class="inline-flex items-center gap-1 text-[11px] bg-surface-high border border-white/10 rounded px-2 py-0.5 text-primary/90 max-w-[140px]">
                <span class="truncate">${escapeHtml(p.city)}</span>
                <button class="compare-remove-btn text-gray-400 hover:text-white cursor-pointer" data-id="${escapeHtml(p.id)}" aria-label="Remove ${escapeHtml(p.title)}">&times;</button>
              </span>
            `).join('')}
          </div>
        </div>
        <button id="compare-open-btn" class="btn-primary px-3.5 py-1.5 text-[10px] font-semibold shrink-0" ${items.length < 2 ? 'disabled style="opacity:0.55"' : ''}>
          Side-by-Side
        </button>
        <button id="compare-clear-btn" class="text-[10px] uppercase tracking-wider text-gray-400 hover:text-white shrink-0 cursor-pointer">
          Clear
        </button>
      </div>

      ${modalOpen ? `
        <div id="compare-modal-backdrop" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="w-full max-w-5xl max-h-[88vh] overflow-auto bg-surface-low border border-white/15 rounded-lg shadow-2xl">
            <div class="px-6 py-4 border-b border-white/10 flex items-center justify-between sticky top-0 bg-surface-low z-10">
              <div>
                <p class="text-[10px] uppercase tracking-[0.18em] text-secondary font-medium">Side-by-Side Dossier</p>
                <h3 class="font-display text-2xl font-medium text-white">Compare Residences</h3>
              </div>
              <button id="compare-close-btn" class="p-2 text-gray-400 hover:text-white cursor-pointer" aria-label="Close comparison">
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>

            <div class="p-6 overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse min-w-[600px]">
                <thead>
                  <tr class="border-b border-white/10">
                    <th class="py-3 pr-4 text-[10px] uppercase tracking-wider text-gray-400 font-medium w-36">Attribute</th>
                    ${items.map(p => `
                      <th class="py-3 px-4 align-top">
                        <img src="${escapeHtml(p.mainImage)}" alt="${escapeHtml(p.title)}" class="w-full h-28 object-cover rounded mb-2 bg-surface-high">
                        <p class="font-display text-base font-medium text-white">${escapeHtml(p.title)}</p>
                        <p class="text-[11px] text-gray-400 font-normal">${escapeHtml(p.city)} · ${escapeHtml(p.type)}</p>
                      </th>
                    `).join('')}
                  </tr>
                </thead>
                <tbody class="divide-y divide-white/5 text-primary/90">
                  <tr>
                    <td class="py-3 pr-4 text-gray-400">Asking Price</td>
                    ${items.map(p => `<td class="py-3 px-4 font-display text-base text-secondary">${escapeHtml(p.priceFormatted)}</td>`).join('')}
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 text-gray-400">Price / Sq Ft</td>
                    ${items.map(p => `<td class="py-3 px-4 font-medium">${ppsf(p)} / sq ft</td>`).join('')}
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 text-gray-400">Interior Area</td>
                    ${items.map(p => `<td class="py-3 px-4">${Number(p.sqft).toLocaleString()} sq ft</td>`).join('')}
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 text-gray-400">Bedrooms / Baths</td>
                    ${items.map(p => `<td class="py-3 px-4">${p.beds} Beds · ${p.baths} Baths</td>`).join('')}
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 text-gray-400">Lot / Scale</td>
                    ${items.map(p => `<td class="py-3 px-4">${escapeHtml(p.lotSize || '—')}</td>`).join('')}
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 text-gray-400">Year Built</td>
                    ${items.map(p => `<td class="py-3 px-4">${p.yearBuilt}</td>`).join('')}
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 text-gray-400">Energy Rating</td>
                    ${items.map(p => `<td class="py-3 px-4">${escapeHtml(p.telemetry?.energyEfficiency || '—')}</td>`).join('')}
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 text-gray-400">Actions</td>
                    ${items.map(p => `
                      <td class="py-4 px-4">
                        <div class="flex flex-wrap gap-2">
                          <button class="compare-view-btn btn-primary px-3 py-1.5 text-[10px]" data-id="${escapeHtml(p.id)}">View</button>
                          <a href="${buildGoogleMapsUrl(p)}" target="_blank" rel="noopener noreferrer" class="btn-glass px-3 py-1.5 text-[10px]">Map</a>
                        </div>
                      </td>
                    `).join('')}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ` : ''}
    `;

    container.querySelectorAll('.compare-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => store.toggleCompare(btn.getAttribute('data-id')));
    });

    container.querySelector('#compare-clear-btn')?.addEventListener('click', () => store.clearCompare());

    container.querySelector('#compare-open-btn')?.addEventListener('click', () => {
      if (items.length >= 2) {
        modalOpen = true;
        render();
      }
    });

    container.querySelector('#compare-close-btn')?.addEventListener('click', () => {
      modalOpen = false;
      render();
    });

    container.querySelector('#compare-modal-backdrop')?.addEventListener('click', e => {
      if (e.target.id === 'compare-modal-backdrop') {
        modalOpen = false;
        render();
      }
    });

    container.querySelectorAll('.compare-view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modalOpen = false;
        store.setRoute('property-detail', btn.getAttribute('data-id'));
      });
    });
  }

  render();
  store.subscribe(render);
}
