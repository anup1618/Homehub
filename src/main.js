import './styles/main.css';
import { store } from './store.js';
import { initShaderBackground } from './components/ShaderBackground.js';
import { renderNavbar } from './components/Navbar.js';
import { renderModals } from './components/Modals.js';
import { initConciergeChat } from './components/ConciergeChat.js';
import { renderCompareDrawer } from './components/CompareDrawer.js';
import { renderHomeView, destroyHomePreview } from './views/HomeView.js';
import { renderBrowseView } from './views/BrowseView.js';
import { renderPropertyDetailView } from './views/PropertyDetailView.js';
import { renderDigitalTwinView } from './views/DigitalTwinView.js';
import { renderAdvisorsView } from './views/AdvisorsView.js';
import { renderListPropertyView } from './views/ListPropertyView.js';

function renderFooter(container) {
  container.innerHTML = `
    <div class="max-w-7xl mx-auto px-6 md:px-12 py-16">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
        <div class="space-y-4 md:col-span-1">
          <div class="flex items-center gap-2">
            <span class="font-display text-2xl font-bold tracking-tight text-white glow-text">Home<span class="text-secondary">Hub</span></span>
          </div>
          <p class="text-xs text-gray-400 font-light leading-relaxed">
            Private residential brokerage offering architectural homes, measured 3D walkthroughs, and senior partner representation.
          </p>
          <div class="flex items-center gap-2 pt-2">
            <span class="text-[10px] uppercase font-semibold tracking-widest text-secondary border border-secondary/30 px-3 py-1 rounded bg-secondary/10">Private Brokerage</span>
          </div>
        </div>

        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-widest text-white">Markets</h4>
          <ul class="space-y-2 text-xs text-gray-400 font-light">
            <li><a href="#browse" class="hover:text-secondary transition-colors" data-route="browse">Bel Air & Beverly Hills</a></li>
            <li><a href="#browse" class="hover:text-secondary transition-colors" data-route="browse">Manhattan</a></li>
            <li><a href="#browse" class="hover:text-secondary transition-colors" data-route="browse">Miami Venetian Islands</a></li>
            <li><a href="#browse" class="hover:text-secondary transition-colors" data-route="browse">Palm Jumeirah, Dubai</a></li>
            <li><a href="#browse" class="hover:text-secondary transition-colors" data-route="browse">Cap d'Antibes, Riviera</a></li>
          </ul>
        </div>

        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-widest text-white">Services</h4>
          <ul class="space-y-2 text-xs text-gray-400 font-light">
            <li><a href="#digital-twin" class="hover:text-secondary transition-colors" data-route="digital-twin">3D Walkthrough</a></li>
            <li><a href="#list-property" class="hover:text-secondary transition-colors" data-route="list-property">Market Valuation</a></li>
            <li><a href="#advisors" class="hover:text-secondary transition-colors" data-route="advisors">Private Advisory</a></li>
            <li><a href="#list-property" class="hover:text-secondary transition-colors" data-route="list-property">Off-Market Listings</a></li>
          </ul>
        </div>

        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-widest text-white">Contact</h4>
          <p class="text-xs text-gray-400 font-light">
            450 North Rodeo Drive, Beverly Hills, CA 90210
          </p>
          <p class="text-xs text-secondary font-mono">
            advisory@homehub-estates.com<br>+1 (310) 555-0190
          </p>
          <p class="text-[11px] text-gray-500 pt-1">
            Java Spring Boot API &amp; JPA persistence
          </p>
        </div>
      </div>

      <div class="border-t border-white/10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
        <p>&copy; 2026 HomeHub Estates LLC. All rights reserved.</p>
        <div class="flex items-center gap-6">
          <a href="#" class="hover:text-gray-300 transition-colors">Privacy Policy</a>
          <a href="#" class="hover:text-gray-300 transition-colors">Terms of Use</a>
          <a href="#" class="hover:text-gray-300 transition-colors">Brokerage Disclosures</a>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-route]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      store.setRoute(link.getAttribute('data-route'));
    });
  });
}

const VIEW_MAP = {
  home: renderHomeView,
  browse: renderBrowseView,
  'property-detail': renderPropertyDetailView,
  'digital-twin': renderDigitalTwinView,
  advisors: renderAdvisorsView,
  'list-property': renderListPropertyView,
};

function renderCurrentView(container, route) {
  if (route !== 'home') {
    destroyHomePreview();
  }
  const renderFn = VIEW_MAP[route] || renderHomeView;
  renderFn(container);
}

window.addEventListener('DOMContentLoaded', async () => {
  const navContainer = document.getElementById('nav-container');
  const viewContainer = document.getElementById('view-container');
  const footerContainer = document.getElementById('footer-container');
  const modalsContainer = document.getElementById('modals-container');
  const chatContainer = document.getElementById('concierge-chat-container');
  const compareContainer = document.getElementById('compare-drawer-container');

  initShaderBackground('shader-bg-canvas');

  // Initial render — footer is static, only rendered once
  if (navContainer) renderNavbar(navContainer);
  if (footerContainer) renderFooter(footerContainer);
  if (viewContainer) renderCurrentView(viewContainer, store.state.currentRoute);
  if (modalsContainer) renderModals(modalsContainer);
  if (compareContainer) renderCompareDrawer(compareContainer);
  if (chatContainer) initConciergeChat(chatContainer);

  // Initialize Auth & Supabase Database connections
  await store.init();

  // Track scalar snapshots so we only re-render what actually changed
  let prevRoute = store.state.currentRoute;
  let prevFavCount = store.state.favorites.length;
  let prevModal = store.state.activeModal;
  let prevToastCount = store.state.toasts.length;
  let prevFilters = JSON.stringify(store.state.filters);
  let prevUser = store.state.user ? store.state.user.id : null;
  let prevPropsCount = store.state.properties.length;
  let prevCompareKey = store.state.compareIds.join(',');

  store.subscribe(() => {
    const s = store.state;
    const currentUser = s.user ? s.user.id : null;
    const compareKey = s.compareIds.join(',');
    const routeChanged = s.currentRoute !== prevRoute;
    const favChanged = s.favorites.length !== prevFavCount;
    const modalChanged = s.activeModal !== prevModal;
    const toastChanged = s.toasts.length !== prevToastCount;
    const filtersChanged = JSON.stringify(s.filters) !== prevFilters;
    const userChanged = currentUser !== prevUser;
    const propsChanged = s.properties.length !== prevPropsCount;
    const compareChanged = compareKey !== prevCompareKey;

    // Only update the navbar when route, favourite count, or authenticated user changes
    if (routeChanged || favChanged || userChanged) {
      if (navContainer) renderNavbar(navContainer);
    }

    // Only re-render the active view when route, browse filters, or properties change
    if (routeChanged || filtersChanged || propsChanged || (compareChanged && (s.currentRoute === 'home' || s.currentRoute === 'browse'))) {
      if (viewContainer) renderCurrentView(viewContainer, s.currentRoute);
    }

    // Only re-render modals/toasts when modal state or toasts change
    if (modalChanged || toastChanged || favChanged || userChanged) {
      if (modalsContainer) renderModals(modalsContainer);
    }

    prevRoute = s.currentRoute;
    prevFavCount = s.favorites.length;
    prevModal = s.activeModal;
    prevToastCount = s.toasts.length;
    prevFilters = JSON.stringify(s.filters);
    prevUser = currentUser;
    prevPropsCount = s.properties.length;
    prevCompareKey = compareKey;
  });

  // Hash-based navigation — delegates through the store so subscribers fire correctly
  const validRoutes = ['home', 'browse', 'property-detail', 'digital-twin', 'advisors', 'list-property'];
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash && validRoutes.includes(hash)) {
      store.setRoute(hash);
    }
  });
});
