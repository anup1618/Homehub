import { store } from '../store.js';
import { properties } from '../data/properties.js';
import { advisors } from '../data/advisors.js';
import { renderPropertyCard, wirePropertyCardEvents } from '../utils/propertyCard.js';
import { createDigitalTwinViewer } from '../components/DigitalTwinViewer.js';
import { attachCardTilt, attachScrollReveals } from '../utils/tilt3d.js';

let homePreviewViewer = null;

export function destroyHomePreview() {
  if (homePreviewViewer) {
    homePreviewViewer.destroy();
    homePreviewViewer = null;
  }
}

export function renderHomeView(container) {
  destroyHomePreview();
  const allProps = store.state.properties;
  const featuredProperties = allProps.filter(p => p.featured);
  const signatureProp = featuredProperties[0] || allProps[0];
  const secondaryFeatured = featuredProperties.slice(1, 4);
  const signaturePpsf = signatureProp?.sqft ? Math.round(Number(signatureProp.price) / Number(signatureProp.sqft)) : 0;

  // Compute live market dossier metrics from active inventory
  const marketStats = Object.values(
    allProps.reduce((acc, p) => {
      const city = p.city || 'Other';
      if (!acc[city]) acc[city] = { city, count: 0, totalPpsf: 0, image: p.mainImage, neighborhood: p.neighborhood || city };
      acc[city].count += 1;
      acc[city].totalPpsf += p.sqft ? Number(p.price) / Number(p.sqft) : 0;
      return acc;
    }, {})
  ).map(m => ({ ...m, avgPpsf: Math.round(m.totalPpsf / Math.max(m.count, 1)) }));

  const collections = [
    { label: 'Waterfront Sanctuaries', type: 'Waterfront', keyword: '', icon: 'sailing' },
    { label: 'Skyline Penthouses', type: 'Penthouse', keyword: '', icon: 'apartment' },
    { label: 'Alpine Retreats', type: 'Modern Estate', keyword: 'Aspen', icon: 'landscape' },
    { label: 'Architectural Villas', type: 'Villa', keyword: '', icon: 'villa' },
    { label: 'Coastal Europe', type: 'All', keyword: 'Antibes', icon: 'public' }
  ];

  const html = `
    <div class="relative min-h-screen pt-20">
      <!-- Hero -->
      <section class="relative min-h-[92vh] flex items-center justify-center overflow-hidden py-16 px-6 md:px-12">
        <div class="absolute inset-0 z-0 overflow-hidden">
          <img id="hero-parallax-img" src="/images/AB6AXuCpenHFTF3i53_5ELnfMBf8uJqOqmktl3lnxVtThqKZFFVfFd449QvSBdXpzeCyOtM8rU2KbE3ZnKpIZq1JOz2ASmbELX-M-b479aed4d661.png" alt="Luxury estate" class="w-full h-full object-cover opacity-40 scale-110 will-change-transform transition-transform duration-300 ease-out">
          <div class="absolute inset-0 hero-gradient"></div>
        </div>

        <div class="relative z-10 max-w-6xl mx-auto text-center">
          <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded border border-secondary/35 text-secondary text-[10px] uppercase font-medium tracking-[0.2em] mb-7 bg-black/35">
            Los Angeles &middot; New York &middot; Miami &middot; Aspen &middot; Dubai &middot; Antibes
          </div>

          <h1 class="font-display text-4xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-normal text-white leading-[1.08] mb-6 tracking-tight">
            Architectural Homes, <br/><span class="italic text-secondary">Privately Represented</span>
          </h1>

          <p class="font-body text-sm sm:text-base md:text-lg text-primary/80 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            Selected residences across six international markets, documented with measured 3D models and represented directly by our senior partners.
          </p>

          <!-- Search Bar -->
          <div class="glass-panel-heavy p-3 rounded-lg max-w-4xl mx-auto border border-white/15">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <div class="flex items-center gap-3 px-4 py-3 bg-surface-high rounded border border-white/5 focus-within:border-secondary/50">
                <span class="material-symbols-outlined text-secondary">location_on</span>
                <div class="text-left w-full">
                  <label class="block text-[10px] text-gray-400 font-medium uppercase tracking-wider">Location</label>
                  <input type="text" id="hero-location-input" placeholder="Bel Air, Manhattan, Miami..." class="w-full bg-transparent text-xs sm:text-sm text-white focus:outline-none placeholder-gray-500">
                </div>
              </div>

              <div class="flex items-center gap-3 px-4 py-3 bg-surface-high rounded border border-white/5 focus-within:border-secondary/50">
                <span class="material-symbols-outlined text-secondary">domain</span>
                <div class="text-left w-full">
                  <label class="block text-[10px] text-gray-400 font-medium uppercase tracking-wider">Property Type</label>
                  <select id="hero-type-select" class="w-full bg-transparent text-xs sm:text-sm text-white focus:outline-none cursor-pointer">
                    <option value="All" class="bg-surface-high text-white">All Types</option>
                    <option value="Villa" class="bg-surface-high text-white">Villa</option>
                    <option value="Penthouse" class="bg-surface-high text-white">Penthouse</option>
                    <option value="Waterfront" class="bg-surface-high text-white">Waterfront</option>
                    <option value="Modern Estate" class="bg-surface-high text-white">Modern Estate</option>
                  </select>
                </div>
              </div>

              <button id="hero-search-btn" class="w-full h-full py-4 btn-primary text-xs font-semibold tracking-widest flex items-center justify-center gap-2">
                <span class="material-symbols-outlined text-[18px]">search</span>
                Search Listings
              </button>
            </div>
          </div>

          <!-- Search-as-Curation Lifestyle Collections -->
          <div class="flex flex-wrap justify-center items-center gap-2 mt-7 text-xs">
            <span class="text-[10px] uppercase tracking-[0.18em] text-gray-500 mr-1">Curated:</span>
            ${collections.map(c => `
              <button class="collection-pill px-3.5 py-1.5 rounded border border-white/15 bg-black/35 text-primary/90 hover:text-secondary hover:border-secondary/60 text-[11px] tracking-wide transition-colors inline-flex items-center gap-1.5 cursor-pointer" data-type="${c.type}" data-keyword="${c.keyword}">
                <span class="material-symbols-outlined text-[14px] text-secondary">${c.icon}</span>
                ${c.label}
              </button>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- Stats Bar -->
      <section class="py-12 border-y border-white/10 bg-surface-low/60 relative">
        <div class="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div class="p-6 border-r border-white/5 last:border-r-0">
            <h3 class="font-display text-3xl sm:text-4xl font-medium text-secondary mb-1">1,400+</h3>
            <p class="text-[10px] uppercase tracking-[0.18em] text-gray-400">Closings Since 2012</p>
          </div>
          <div class="p-6 border-r border-white/5 last:border-r-0">
            <h3 class="font-display text-3xl sm:text-4xl font-medium text-secondary mb-1">$4.2B</h3>
            <p class="text-[10px] uppercase tracking-[0.18em] text-gray-400">Lifetime Volume</p>
          </div>
          <div class="p-6 border-r border-white/5 last:border-r-0">
            <h3 class="font-display text-3xl sm:text-4xl font-medium text-secondary mb-1">6</h3>
            <p class="text-[10px] uppercase tracking-[0.18em] text-gray-400">Regional Offices</p>
          </div>
          <div class="p-6">
            <h3 class="font-display text-3xl sm:text-4xl font-medium text-secondary mb-1">42%</h3>
            <p class="text-[10px] uppercase tracking-[0.18em] text-gray-400">Off-Market Sales</p>
          </div>
        </div>
      </section>

      <!-- Editorial Asymmetrical Featured Showcase -->
      <section class="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <div>
            <span class="text-secondary text-[10px] uppercase font-medium tracking-[0.2em] block mb-2">Editorial Selection</span>
            <h2 class="font-display text-3xl sm:text-4xl md:text-5xl font-normal text-white">Signature Residences</h2>
          </div>
          <button class="btn-glass px-6 py-3 text-[11px] uppercase tracking-[0.14em] font-medium flex items-center gap-2 cursor-pointer" id="home-view-all-btn">
            View Portfolio <span class="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>

        ${signatureProp ? `
          <article class="grid grid-cols-1 lg:grid-cols-12 gap-0 rounded-lg overflow-hidden bg-surface-low border border-white/10 mb-10 reveal-up">
            <div class="lg:col-span-7 relative min-h-[320px] lg:min-h-[430px] overflow-hidden bg-surface-high group">
              <img src="${signatureProp.mainImage}" alt="${signatureProp.title}" class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" loading="lazy">
              <span class="absolute top-5 left-5 bg-surface/90 border border-secondary/40 text-secondary text-[10px] uppercase tracking-[0.18em] px-3 py-1 rounded">Lead Offering</span>
            </div>
            <div class="lg:col-span-5 p-8 lg:p-10 flex flex-col justify-between">
              <div class="space-y-4">
                <p class="text-[10px] uppercase tracking-[0.2em] text-secondary">${signatureProp.city} &middot; ${signatureProp.type}</p>
                <h3 class="font-display text-3xl sm:text-4xl font-normal text-white leading-tight">${signatureProp.title}</h3>
                <p class="text-xs italic text-primary/70 font-display text-base">"${signatureProp.tagline || ''}"</p>
                <p class="text-xs text-gray-400 leading-relaxed font-light line-clamp-3">${signatureProp.description}</p>
                <div class="grid grid-cols-3 gap-3 py-4 border-y border-white/10 text-xs">
                  <div>
                    <span class="text-[10px] uppercase tracking-wider text-gray-500 block">Asking</span>
                    <span class="font-display text-lg text-primary">${signatureProp.priceFormatted}</span>
                  </div>
                  <div>
                    <span class="text-[10px] uppercase tracking-wider text-gray-500 block">Price / Sq Ft</span>
                    <span class="text-sm font-medium text-secondary">$${signaturePpsf.toLocaleString()}</span>
                  </div>
                  <div>
                    <span class="text-[10px] uppercase tracking-wider text-gray-500 block">Scale</span>
                    <span class="text-sm text-white">${signatureProp.beds} Bed · ${Number(signatureProp.sqft).toLocaleString()} sf</span>
                  </div>
                </div>
              </div>
              <div class="flex flex-wrap gap-3 pt-6">
                <button class="btn-primary px-6 py-3 text-[11px] font-semibold flex-1 sig-view-btn" data-id="${signatureProp.id}">
                  View Residence
                </button>
                <button class="btn-glass px-5 py-3 text-[11px] font-medium sig-tour-btn" data-id="${signatureProp.id}">
                  Schedule Viewing
                </button>
              </div>
            </div>
          </article>
        ` : ''}

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          ${secondaryFeatured.map(p => renderPropertyCard(p)).join('')}
        </div>
      </section>

      <!-- Global Markets Dossier -->
      <section class="py-20 px-6 md:px-12 border-y border-white/10 bg-surface-low/50">
        <div class="max-w-7xl mx-auto">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-3">
            <div>
              <span class="text-secondary text-[10px] uppercase font-medium tracking-[0.2em] block mb-2">Market Intelligence</span>
              <h2 class="font-display text-3xl sm:text-4xl font-normal text-white">Active Regional Markets</h2>
            </div>
            <p class="text-xs text-gray-400 font-light max-w-sm">Live portfolio benchmarks calculated directly from active asking prices per square foot.</p>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            ${marketStats.map(m => `
              <button class="market-dossier-btn group text-left rounded-md overflow-hidden border border-white/10 hover:border-secondary/50 bg-surface transition-colors cursor-pointer" data-city="${m.city}">
                <div class="aspect-[4/3] overflow-hidden bg-surface-high relative">
                  <img src="${m.image}" alt="${m.city}" class="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" loading="lazy">
                  <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div class="absolute bottom-2.5 left-3 right-3">
                    <p class="font-display text-base text-white leading-tight">${m.city}</p>
                    <p class="text-[10px] text-secondary uppercase tracking-wider mt-0.5">$${m.avgPpsf.toLocaleString()} / sf</p>
                  </div>
                </div>
                <div class="px-3 py-2 flex items-center justify-between text-[10px] text-gray-400">
                  <span>${m.count} ${m.count === 1 ? 'Listing' : 'Listings'}</span>
                  <span class="group-hover:text-secondary transition-colors">Explore &rarr;</span>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 3D Twin Teaser -->
      <section class="py-24 px-6 md:px-12 relative overflow-hidden bg-gradient-to-b from-surface-low to-surface">
        <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-6 space-y-6">
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-secondary/10 border border-secondary/30 text-secondary text-xs uppercase font-bold tracking-widest">
              <span class="material-symbols-outlined text-sm">view_in_ar</span> 3D Viewer
            </div>

            <h2 class="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight">
              Explore Every Room Before You Visit
            </h2>

            <p class="text-gray-300 font-light leading-relaxed text-sm md:text-base">
              Tour any property in full 3D from anywhere in the world. HomeHub's digital twin technology gives you real-time climate data, solar analytics, and interactive floor plans — all before stepping through the door.
            </p>

            <div class="grid grid-cols-2 gap-4 pt-2">
              <div class="glass-card p-4 rounded-2xl">
                <span class="material-symbols-outlined text-secondary text-2xl mb-1">thermostat</span>
                <h4 class="text-sm font-bold text-white">Live Climate</h4>
                <p class="text-xs text-gray-400">Real-time HVAC and microclimate data per room.</p>
              </div>
              <div class="glass-card p-4 rounded-2xl">
                <span class="material-symbols-outlined text-secondary text-2xl mb-1">solar_power</span>
                <h4 class="text-sm font-bold text-white">Solar Output</h4>
                <p class="text-xs text-gray-400">Live energy harvest and efficiency metrics.</p>
              </div>
            </div>

            <div class="pt-4 flex flex-wrap gap-4">
              <button class="btn-primary px-8 py-3.5 text-xs font-bold tracking-widest" id="home-launch-twin-btn">
                Open 3D Viewer
              </button>
              <button class="btn-glass px-6 py-3.5 text-xs font-bold tracking-widest" id="home-book-consult-btn">
                Request a 3D Scan
              </button>
            </div>
          </div>

          <div class="lg:col-span-6 relative reveal-up">
            <div class="relative aspect-[4/3] rounded-lg overflow-hidden bg-surface-low border border-secondary/30 shadow-2xl">
              <div id="home-3d-preview" class="w-full h-full"></div>

              <!-- Inline Lighting + Explode controls -->
              <div class="absolute top-3.5 right-3.5 z-10 flex items-center gap-1 bg-black/65 backdrop-blur-md p-1 rounded border border-white/10">
                <button class="home-light-btn px-2 py-1 rounded text-[10px] uppercase tracking-wider text-gray-300 hover:text-white cursor-pointer" data-light="day">Day</button>
                <button class="home-light-btn px-2 py-1 rounded text-[10px] uppercase tracking-wider bg-secondary text-[#15120d] font-medium cursor-pointer" data-light="dusk">Dusk</button>
                <button class="home-light-btn px-2 py-1 rounded text-[10px] uppercase tracking-wider text-gray-300 hover:text-white cursor-pointer" data-light="night">Night</button>
                <button id="home-explode-btn" class="px-2 py-1 rounded text-[10px] uppercase tracking-wider text-gray-300 hover:text-secondary border-l border-white/10 pl-2 ml-0.5 cursor-pointer">Explode</button>
              </div>

              <div class="absolute bottom-3.5 left-3.5 right-3.5 px-4 py-3 rounded-md bg-black/75 backdrop-blur-md border border-white/10 flex justify-between items-center">
                <div>
                  <span class="text-[10px] text-secondary uppercase font-medium tracking-[0.16em]">Live 3D Preview</span>
                  <h4 class="text-sm font-medium text-white">Bel Air Crest — Interactive Study</h4>
                  <p class="text-[11px] text-gray-400">Drag to rotate · Scroll to zoom</p>
                </div>
                <button class="btn-primary p-2.5" id="twin-play-btn" title="Open full 3D tour">
                  <span class="material-symbols-outlined text-[18px]">open_in_full</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Advisors Preview -->
      <section class="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-16">
          <span class="text-secondary text-xs uppercase font-bold tracking-widest block mb-2">Meet the Team</span>
          <h2 class="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">Your Dedicated Advisors</h2>
          <p class="text-gray-400 font-light text-sm">Experienced negotiators who handle complex high-value deals with complete discretion.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          ${advisors.map(adv => `
            <div class="glass-card tilt-3d rounded-lg p-6 flex flex-col justify-between group border-white/10 hover:border-secondary/40 reveal-up">
              <div class="text-center mb-6">
                <div class="relative w-28 h-28 mx-auto mb-4">
                  ${adv.image
                    ? `<img src="${adv.image}" alt="${adv.name}" class="w-full h-full object-cover rounded-full border border-secondary/50 p-0.5">`
                    : `<div class="w-full h-full rounded-full border border-secondary/40 bg-surface-high flex items-center justify-center font-display text-2xl text-secondary">${adv.name.split(' ').map(n => n[0]).join('')}</div>`
                  }
                </div>
                <h3 class="font-display text-xl font-bold text-white">${adv.name}</h3>
                <p class="text-xs text-secondary font-semibold">${adv.title}</p>
                <p class="text-[11px] text-gray-400 mt-1">${adv.territory}</p>
              </div>

              <div class="space-y-3">
                <div class="flex justify-between py-2 border-y border-white/10 text-xs">
                  <span class="text-gray-400">Closed Volume</span>
                  <span class="font-bold text-white">${adv.totalSales}</span>
                </div>
                <p class="text-xs text-gray-300 font-light line-clamp-2">${adv.bio}</p>
                <button class="w-full btn-glass py-2.5 text-xs font-bold tracking-wider advisor-card-btn cursor-pointer" data-id="${adv.id}">
                  Book Consultation
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Bottom CTA -->
      <section class="py-24 px-6 md:px-12 relative overflow-hidden text-center bg-gradient-to-t from-surface-low to-transparent border-t border-white/10">
        <div class="max-w-3xl mx-auto space-y-6 relative z-10">
          <span class="text-secondary text-xs uppercase font-bold tracking-widest block">Get Started</span>
          <h2 class="font-display text-3xl sm:text-5xl font-bold text-white">Ready to Buy or Sell?</h2>
          <p class="text-gray-300 font-light text-sm md:text-base max-w-xl mx-auto">
            Speak directly with a partner to arrange a private showing or request a confidential market valuation.
          </p>
          <div class="pt-4 flex flex-wrap justify-center gap-4">
            <button class="btn-primary px-8 py-4 text-xs font-bold tracking-widest" id="cta-list-property-btn">
              List Your Property
            </button>
            <button class="btn-glass px-8 py-4 text-xs font-bold tracking-widest" id="cta-browse-estates-btn">
              Browse Properties
            </button>
          </div>
        </div>
      </section>
    </div>
  `;

  container.innerHTML = html;

  // Search
  const searchBtn = container.querySelector('#hero-search-btn');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const keyword = container.querySelector('#hero-location-input')?.value || '';
      const type = container.querySelector('#hero-type-select')?.value || 'All';
      store.setFilters({ keyword, type });
      store.setRoute('browse');
    });
  }

  container.querySelectorAll('.collection-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      store.setFilters({
        type: pill.getAttribute('data-type') || 'All',
        keyword: pill.getAttribute('data-keyword') || ''
      });
      store.setRoute('browse');
    });
  });

  container.querySelectorAll('.market-dossier-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setFilters({ keyword: btn.getAttribute('data-city') || '', type: 'All' });
      store.setRoute('browse');
    });
  });

  container.querySelectorAll('.sig-view-btn').forEach(btn => {
    btn.addEventListener('click', () => store.setRoute('property-detail', btn.getAttribute('data-id')));
  });

  container.querySelectorAll('.sig-tour-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const prop = allProps.find(p => p.id === btn.getAttribute('data-id')) || signatureProp;
      store.openModal('book-tour', { property: prop });
    });
  });

  const viewAllBtn = container.querySelector('#home-view-all-btn');
  if (viewAllBtn) viewAllBtn.addEventListener('click', () => store.setRoute('browse'));

  // Property card events (shared utility)
  wirePropertyCardEvents(container);

  // Subtle 3D tilt + warm specular glare on cards
  attachCardTilt(container, '.tilt-3d');
  attachScrollReveals(container);

  // Subtle hero 3D parallax depth on mouse move
  const heroImg = container.querySelector('#hero-parallax-img');
  const heroSection = heroImg?.closest('section');
  if (heroImg && heroSection && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    heroSection.addEventListener('pointermove', e => {
      const r = heroSection.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * -18;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * -12;
      heroImg.style.transform = `scale(1.1) translate3d(${dx}px, ${dy}px, 0)`;
    });
  }

  // Boot live interactive 3D architectural model right inside the homepage
  const previewEl = container.querySelector('#home-3d-preview');
  if (previewEl) {
    homePreviewViewer = createDigitalTwinViewer(previewEl, { compact: true, lighting: 'dusk' });

    container.querySelectorAll('.home-light-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.home-light-btn').forEach(b => {
          b.classList.remove('bg-secondary', 'text-[#15120d]', 'font-medium');
          b.classList.add('text-gray-300');
        });
        btn.classList.add('bg-secondary', 'text-[#15120d]', 'font-medium');
        btn.classList.remove('text-gray-300');
        homePreviewViewer?.setLighting(btn.getAttribute('data-light'));
      });
    });

    let previewExploded = false;
    const explodeBtn = container.querySelector('#home-explode-btn');
    explodeBtn?.addEventListener('click', () => {
      previewExploded = !previewExploded;
      homePreviewViewer?.setExploded(previewExploded);
      explodeBtn.classList.toggle('text-secondary', previewExploded);
    });
  }

  // Digital twin buttons
  const launchTwinBtn = container.querySelector('#home-launch-twin-btn');
  const playTwinBtn = container.querySelector('#twin-play-btn');
  if (launchTwinBtn) launchTwinBtn.addEventListener('click', () => store.setRoute('digital-twin'));
  if (playTwinBtn) playTwinBtn.addEventListener('click', () => store.setRoute('digital-twin'));

  const bookConsultBtn = container.querySelector('#home-book-consult-btn');
  if (bookConsultBtn) bookConsultBtn.addEventListener('click', () => store.openModal('book-tour', { property: properties[0] }));

  // Advisor buttons
  container.querySelectorAll('.advisor-card-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const adv = advisors.find(a => a.id === btn.getAttribute('data-id'));
      store.openModal('contact-advisor', { advisor: adv });
    });
  });

  const ctaListBtn = container.querySelector('#cta-list-property-btn');
  if (ctaListBtn) ctaListBtn.addEventListener('click', () => store.setRoute('list-property'));

  const ctaBrowseBtn = container.querySelector('#cta-browse-estates-btn');
  if (ctaBrowseBtn) ctaBrowseBtn.addEventListener('click', () => store.setRoute('browse'));
}
