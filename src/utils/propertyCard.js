import { store } from '../store.js';

/**
 * Renders a single listing card used by HomeView and BrowseView.
 */
export function renderPropertyCard(p) {
  const isFav = store.isFavorite(p.id);
  const isCmp = store.isComparing(p.id);
  const pricePerSqft = p.sqft ? Math.round(Number(p.price) / Number(p.sqft)) : null;

  return `
    <article class="glass-card tilt-3d rounded-lg overflow-hidden flex flex-col group reveal-up">
      <div class="relative aspect-[16/11] overflow-hidden bg-surface-high">
        <img src="${p.mainImage}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" loading="lazy">
        <div class="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20"></div>

        <div class="absolute top-3.5 left-3.5 flex gap-2">
          <span class="bg-surface/90 text-secondary font-medium text-[10px] tracking-[0.14em] uppercase px-2.5 py-1 rounded border border-secondary/35">${p.badge || 'ACTIVE'}</span>
          <span class="bg-black/60 text-primary text-[10px] uppercase tracking-wider px-2.5 py-1 rounded border border-white/10">${p.type}</span>
        </div>

        <button
          class="absolute top-3.5 right-3.5 p-2 rounded bg-black/60 border border-white/10 transition-colors fav-toggle-btn cursor-pointer ${isFav ? 'text-secondary border-secondary/50' : 'text-white hover:text-secondary'}"
          data-id="${p.id}"
          title="${isFav ? 'Remove from saved' : 'Save property'}"
        >
          <span class="material-symbols-outlined text-[18px] ${isFav ? 'fill-1' : ''}">favorite</span>
        </button>

        ${p.digitalTwinAvailable ? `
          <div class="absolute bottom-3.5 left-3.5 flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/70 border border-white/15 text-[10px] uppercase tracking-wider text-primary/90">
            <span class="material-symbols-outlined text-[13px] text-secondary">view_in_ar</span>
            3D Model
          </div>
        ` : ''}
      </div>

      <div class="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div class="flex justify-between items-baseline mb-1.5">
            <p class="font-display text-2xl font-medium text-primary">${p.priceFormatted}</p>
            <span class="text-[11px] text-gray-400">${Number(p.sqft).toLocaleString()} sq ft${pricePerSqft ? ` · <span class="text-secondary">$${pricePerSqft.toLocaleString()}/sf</span>` : ''}</span>
          </div>
          <h3 class="font-display text-lg font-medium text-white group-hover:text-secondary transition-colors mb-1 truncate">${p.title}</h3>
          <p class="text-xs text-gray-400 flex items-center gap-1 mb-5 truncate">
            <span class="material-symbols-outlined text-[14px] text-secondary">location_on</span>
            ${p.location}
          </p>
        </div>

        <div>
          <div class="grid grid-cols-3 gap-2 py-3 border-y border-white/10 text-center mb-5">
            <div>
              <span class="block font-medium text-white text-sm">${p.beds}</span>
              <span class="text-[10px] text-gray-400 uppercase tracking-wider">Beds</span>
            </div>
            <div>
              <span class="block font-medium text-white text-sm">${p.baths}</span>
              <span class="text-[10px] text-gray-400 uppercase tracking-wider">Baths</span>
            </div>
            <div>
              <span class="block font-medium text-white text-sm">${p.yearBuilt}</span>
              <span class="text-[10px] text-gray-400 uppercase tracking-wider">Built</span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button class="flex-1 btn-primary py-2.5 text-[11px] font-semibold prop-card-view-btn cursor-pointer" data-id="${p.id}">
              View Residence
            </button>
            <button class="p-2.5 btn-glass prop-card-compare-btn cursor-pointer ${isCmp ? 'border-secondary text-secondary bg-secondary/10' : ''}" data-id="${p.id}" title="${isCmp ? 'Remove from comparison' : 'Compare residence'}">
              <span class="material-symbols-outlined text-[18px]">compare_arrows</span>
            </button>
            <button class="p-2.5 btn-glass prop-card-twin-btn cursor-pointer" data-id="${p.id}" title="Open 3D walkthrough">
              <span class="material-symbols-outlined text-[18px]">view_in_ar</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

export function wirePropertyCardEvents(container) {
  container.querySelectorAll('.prop-card-view-btn').forEach(btn => {
    btn.addEventListener('click', () => store.setRoute('property-detail', btn.getAttribute('data-id')));
  });

  container.querySelectorAll('.prop-card-twin-btn').forEach(btn => {
    btn.addEventListener('click', () => store.setRoute('digital-twin', btn.getAttribute('data-id')));
  });

  container.querySelectorAll('.fav-toggle-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      store.toggleFavorite(btn.getAttribute('data-id'));
    });
  });

  container.querySelectorAll('.prop-card-compare-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      store.toggleCompare(btn.getAttribute('data-id'));
    });
  });
}
