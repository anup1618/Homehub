import { store } from '../store.js';
import { properties } from '../data/properties.js';
import { createDigitalTwinViewer } from '../components/DigitalTwinViewer.js';

// Module-level reference so we can destroy the old viewer before creating a new one.
// This prevents the memory leak caused by orphaned animation loops on every route change.
let activeViewer = null;

export function renderDigitalTwinView(container) {
  // Clean up any existing Three.js instance before re-rendering
  if (activeViewer) {
    activeViewer.destroy();
    activeViewer = null;
  }

  const prop = store.getSelectedProperty();

  const html = `
    <div class="min-h-screen pt-24 pb-16 px-6 md:px-12 max-w-7xl mx-auto flex flex-col">
      <!-- Header -->
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-white/10">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="text-secondary text-[10px] uppercase font-semibold tracking-[0.2em]">Architectural 3D Model</span>
          </div>
          <h1 class="font-display text-2xl sm:text-4xl font-semibold text-white">${prop.title}</h1>
        </div>

        <div class="flex items-center gap-3 w-full md:w-auto">
          <select id="twin-property-switcher" class="bg-surface-high border border-white/15 rounded-md px-4 py-2.5 text-xs text-white focus:border-secondary outline-none cursor-pointer flex-1 md:flex-initial">
            ${store.state.properties.map(p => `
              <option value="${p.id}" ${p.id === prop.id ? 'selected' : ''}>${p.title} — ${p.city}</option>
            `).join('')}
          </select>

          <button class="btn-primary px-5 py-2.5 text-xs font-bold whitespace-nowrap" id="twin-book-tour-btn">
            Book a Tour
          </button>
        </div>
      </div>

      <!-- 3D Canvas + Telemetry -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 items-stretch">
        <!-- 3D Viewport -->
        <div class="lg:col-span-8 glass-panel-heavy rounded-lg p-4 border border-secondary/25 relative flex flex-col min-h-[540px]">
          <!-- Floating Controls -->
          <div class="absolute top-6 left-6 right-6 z-10 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
            <div class="flex items-center gap-1 pointer-events-auto bg-black/70 backdrop-blur-md p-1 rounded-md border border-white/10">
              <button class="floor-btn px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors bg-secondary text-[#15120d]" data-floor="all">All</button>
              <button class="floor-btn px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors text-gray-300 hover:text-white" data-floor="ground">Level 1</button>
              <button class="floor-btn px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors text-gray-300 hover:text-white" data-floor="penthouse">Level 2</button>
              <button class="floor-btn px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors text-gray-300 hover:text-white" data-floor="rooftop">Roof</button>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 pointer-events-auto">
              <div class="flex items-center gap-0.5 bg-black/70 backdrop-blur-md p-1 rounded-md border border-white/10">
                <button class="light-btn px-2.5 py-1 rounded text-[10px] uppercase tracking-wider font-medium text-gray-300 hover:text-white" data-light="day">Day</button>
                <button class="light-btn px-2.5 py-1 rounded text-[10px] uppercase tracking-wider font-medium bg-secondary text-[#15120d]" data-light="dusk">Dusk</button>
                <button class="light-btn px-2.5 py-1 rounded text-[10px] uppercase tracking-wider font-medium text-gray-300 hover:text-white" data-light="night">Night</button>
              </div>
              <button class="px-2.5 py-1.5 rounded-md bg-black/70 border border-white/10 text-[11px] font-medium text-gray-300 hover:text-secondary flex items-center gap-1 cursor-pointer" id="toggle-exploded-btn">
                <span class="material-symbols-outlined text-[15px]">layers</span> Explode
              </button>
              <button class="px-2.5 py-1.5 rounded-md bg-black/70 border border-white/10 text-[11px] font-medium text-gray-300 hover:text-secondary flex items-center gap-1 cursor-pointer" id="toggle-wireframe-btn">
                <span class="material-symbols-outlined text-[15px]">grid_3x3</span> CAD
              </button>
            </div>
          </div>

          <!-- Hotspot Selection Card -->
          <div id="twin-hotspot-card" class="hidden absolute bottom-16 left-6 z-10 max-w-xs p-3.5 rounded-md bg-black/80 backdrop-blur-md border border-secondary/40 text-xs">
            <p class="text-[10px] uppercase tracking-[0.16em] text-secondary font-medium" id="hotspot-name"></p>
            <p class="text-primary/90 mt-0.5" id="hotspot-stat"></p>
          </div>

          <!-- WebGL Canvas -->
          <div id="twin-canvas-container" class="w-full flex-1 rounded-md overflow-hidden relative bg-surface" style="min-height: 490px;"></div>

          <!-- Bottom Bar: Camera Presets + Hint -->
          <div class="mt-3 flex flex-wrap justify-between items-center gap-2 text-[11px] text-gray-400 px-1">
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] uppercase tracking-wider text-gray-500 mr-1">View:</span>
              <button class="cam-preset-btn px-2 py-1 rounded border border-white/10 text-[10px] uppercase tracking-wider text-gray-300 hover:border-secondary hover:text-secondary cursor-pointer" data-cam="hero">Hero</button>
              <button class="cam-preset-btn px-2 py-1 rounded border border-white/10 text-[10px] uppercase tracking-wider text-gray-300 hover:border-secondary hover:text-secondary cursor-pointer" data-cam="aerial">Aerial</button>
              <button class="cam-preset-btn px-2 py-1 rounded border border-white/10 text-[10px] uppercase tracking-wider text-gray-300 hover:border-secondary hover:text-secondary cursor-pointer" data-cam="pool">Pool</button>
              <button class="cam-preset-btn px-2 py-1 rounded border border-white/10 text-[10px] uppercase tracking-wider text-gray-300 hover:border-secondary hover:text-secondary cursor-pointer" data-cam="rear">Rear</button>
            </div>
            <span class="flex items-center gap-1 text-[10px] text-gray-500">
              <span class="material-symbols-outlined text-xs text-secondary">touch_app</span>
              Drag to orbit · Scroll to zoom · Click brass markers
            </span>
          </div>
        </div>

        <!-- Telemetry Sidebar -->
        <div class="lg:col-span-4 space-y-6">
          <!-- Live Sensors -->
          <div class="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
            <div class="flex justify-between items-center pb-3 border-b border-white/10">
              <h3 class="font-display text-base font-medium text-white flex items-center gap-2">
                <span class="material-symbols-outlined text-secondary">sensors</span> Building Systems
              </h3>
              <span class="text-[10px] uppercase tracking-wider text-tertiary">Sample Readings</span>
            </div>

            <div class="space-y-3 text-xs">
              <div class="p-3 rounded-2xl bg-surface-high/70 border border-white/5 space-y-1">
                <div class="flex justify-between text-gray-400">
                  <span>Grand Salon Temperature</span>
                  <span class="text-white font-bold font-mono">71.4°F</span>
                </div>
                <div class="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                  <div class="bg-secondary h-full rounded-full" style="width: 72%;"></div>
                </div>
                <p class="text-[10px] text-gray-500">HVAC Zone 1 · Humidity 42%</p>
              </div>

              <div class="p-3 rounded-2xl bg-surface-high/70 border border-white/5 space-y-1">
                <div class="flex justify-between text-gray-400">
                  <span>Solar Yield</span>
                  <span class="text-secondary font-bold font-mono">${prop.telemetry.solarOutput}</span>
                </div>
                <div class="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                  <div class="bg-tertiary h-full rounded-full" style="width: 88%;"></div>
                </div>
                <p class="text-[10px] text-gray-500">Battery 94% · Grid export active</p>
              </div>

              <div class="p-3 rounded-2xl bg-surface-high/70 border border-white/5 space-y-1">
                <div class="flex justify-between text-gray-400">
                  <span>Pool Filtration</span>
                  <span class="text-white font-bold font-mono">82°F · 140 GPM</span>
                </div>
                <div class="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                  <div class="bg-secondary h-full rounded-full" style="width: 95%;"></div>
                </div>
                <p class="text-[10px] text-gray-500">Ozone sanitized · Salinity 3200 ppm</p>
              </div>

              <div class="p-3 rounded-2xl bg-surface-high/70 border border-white/5 space-y-1">
                <div class="flex justify-between text-gray-400">
                  <span>Security Perimeter</span>
                  <span class="text-tertiary font-bold font-mono">All Clear</span>
                </div>
                <div class="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                  <div class="bg-tertiary h-full rounded-full" style="width: 100%;"></div>
                </div>
                <p class="text-[10px] text-gray-500">12 perimeter zones · Entry monitoring active</p>
              </div>
            </div>
          </div>

          <!-- Property Quick Info -->
          <div class="glass-panel p-6 rounded-3xl border border-white/10 space-y-3">
            <div class="flex items-center gap-3">
              <img src="${prop.mainImage}" alt="${prop.title}" class="w-16 h-16 object-cover rounded-xl" loading="lazy">
              <div>
                <h4 class="text-sm font-bold text-white">${prop.title}</h4>
                <p class="text-xs text-gray-400">${prop.location}</p>
                <p class="text-sm font-bold text-secondary mt-0.5">${prop.priceFormatted}</p>
              </div>
            </div>
            <button class="w-full btn-glass py-2.5 text-xs font-bold text-gray-200 hover:text-secondary cursor-pointer" id="twin-view-details-btn">
              Full Property Details
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Boot the Three.js viewer and store the reference for cleanup
  const twinContainer = container.querySelector('#twin-canvas-container');
  const hotspotCard = container.querySelector('#twin-hotspot-card');
  const hotspotName = container.querySelector('#hotspot-name');
  const hotspotStat = container.querySelector('#hotspot-stat');

  if (twinContainer) {
    activeViewer = createDigitalTwinViewer(twinContainer, {
      lighting: 'dusk',
      onHotspotSelect: info => {
        if (!hotspotCard || !hotspotName || !hotspotStat) return;
        hotspotName.textContent = info.name;
        hotspotStat.textContent = info.stat;
        hotspotCard.classList.remove('hidden');
      }
    });
  }

  // Lighting mode switcher
  container.querySelectorAll('.light-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.light-btn').forEach(b => {
        b.classList.remove('bg-secondary', 'text-[#15120d]');
        b.classList.add('text-gray-300');
      });
      btn.classList.add('bg-secondary', 'text-[#15120d]');
      btn.classList.remove('text-gray-300');
      activeViewer?.setLighting(btn.getAttribute('data-light'));
    });
  });

  // Exploded axonometric floor view
  let explodedOn = false;
  const explodeBtn = container.querySelector('#toggle-exploded-btn');
  if (explodeBtn && activeViewer) {
    explodeBtn.addEventListener('click', () => {
      explodedOn = !explodedOn;
      activeViewer.setExploded(explodedOn);
      explodeBtn.classList.toggle('text-secondary', explodedOn);
      explodeBtn.classList.toggle('border-secondary/50', explodedOn);
    });
  }

  // Camera presets
  container.querySelectorAll('.cam-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeViewer?.setCameraPreset(btn.getAttribute('data-cam'));
    });
  });

  // Property switcher
  const propertySwitcher = container.querySelector('#twin-property-switcher');
  if (propertySwitcher) {
    propertySwitcher.addEventListener('change', e => {
      store.setRoute('digital-twin', e.target.value);
    });
  }

  // Wireframe toggle
  let wireframeOn = false;
  const wireframeBtn = container.querySelector('#toggle-wireframe-btn');
  if (wireframeBtn && activeViewer) {
    wireframeBtn.addEventListener('click', () => {
      wireframeOn = !wireframeOn;
      activeViewer.toggleWireframe(wireframeOn);
      wireframeBtn.classList.toggle('text-secondary', wireframeOn);
      store.addToast(`Wireframe ${wireframeOn ? 'on' : 'off'}`, 'info');
    });
  }

  // Floor selector
  container.querySelectorAll('.floor-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.floor-btn').forEach(b => {
        b.classList.remove('bg-secondary', 'text-[#15120d]');
        b.classList.add('text-gray-300');
      });
      btn.classList.add('bg-secondary', 'text-[#15120d]');
      btn.classList.remove('text-gray-300');
      if (activeViewer) activeViewer.setFloorFocus(btn.getAttribute('data-floor'));
    });
  });

  const bookTourBtn = container.querySelector('#twin-book-tour-btn');
  if (bookTourBtn) bookTourBtn.addEventListener('click', () => store.openModal('book-tour', { property: prop }));

  const viewDetailsBtn = container.querySelector('#twin-view-details-btn');
  if (viewDetailsBtn) viewDetailsBtn.addEventListener('click', () => store.setRoute('property-detail', prop.id));
}
