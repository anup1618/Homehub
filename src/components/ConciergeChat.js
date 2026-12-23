import { store } from '../store.js';
import { chatService } from '../services/chatService.js';
import { advisors } from '../data/advisors.js';
import { escapeHtml } from '../utils/sanitize.js';

const STARTER_PROMPTS = [
  'Waterfront under $15M',
  'Ski home in Aspen',
  'Best for entertaining',
  'Most energy-efficient',
  '6+ bedroom family villa'
];

export function initConciergeChat(container) {
  if (!container) return;

  let isOpen = false;
  let isLoading = false;
  let preferences = null;
  let followUps = STARTER_PROMPTS.slice(0, 3);
  let messages = [
    {
      role: 'assistant',
      text: "Hello — I'm the HomeHub property advisor. Share your budget, preferred city, bedroom count, or lifestyle needs and I'll recommend the best residences from our portfolio.",
      recommendations: [],
      advisor: null
    }
  ];

  function renderText(raw) {
    return escapeHtml(raw).replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');
  }

  function renderPrefChips() {
    if (!preferences) return '';
    const chips = [];
    if (preferences.preferredCity) chips.push(preferences.preferredCity);
    if (preferences.preferredType) chips.push(preferences.preferredType);
    if (preferences.maxBudget) chips.push(`≤ $${(preferences.maxBudget / 1_000_000).toFixed(preferences.maxBudget % 1_000_000 === 0 ? 0 : 1)}M`);
    if (preferences.minBeds) chips.push(`${preferences.minBeds}+ beds`);
    if (preferences.lifestyle) chips.push(preferences.lifestyle);
    if (!chips.length) return '';

    return `
      <div class="px-4 py-2 border-b border-white/10 bg-surface-high/60 flex items-center justify-between gap-2">
        <div class="flex flex-wrap gap-1.5">
          ${chips.map(c => `<span class="text-[10px] px-2 py-0.5 rounded border border-secondary/30 bg-secondary/10 text-secondary uppercase tracking-wider">${escapeHtml(c)}</span>`).join('')}
        </div>
        <button id="chat-reset-btn" class="text-[10px] text-gray-400 hover:text-white uppercase tracking-wider shrink-0 cursor-pointer">Reset</button>
      </div>
    `;
  }

  function renderRecommendations(recs, advisor) {
    if (!recs || recs.length === 0) return '';
    return `
      <div class="mt-3 space-y-2">
        ${recs.map(r => `
          <div class="p-2.5 rounded-md bg-surface border border-white/10 hover:border-secondary/45 transition-colors">
            <div class="flex gap-2.5">
              <img src="${escapeHtml(r.mainImage)}" alt="${escapeHtml(r.title)}" class="w-16 h-14 object-cover rounded shrink-0 bg-surface-high">
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <p class="text-xs font-semibold text-white truncate">${escapeHtml(r.title)}</p>
                  <span class="text-[10px] font-medium text-secondary shrink-0">${r.matchScore}%</span>
                </div>
                <p class="text-[11px] text-primary/90">${escapeHtml(r.priceFormatted)} · ${escapeHtml(r.city)}</p>
                <p class="text-[10px] text-gray-400 truncate mt-0.5">${escapeHtml((r.matchReasons || []).join(' · '))}</p>
              </div>
            </div>
            <div class="flex gap-2 mt-2 pt-2 border-t border-white/5">
              <button class="chat-view-prop text-[10px] uppercase tracking-wider font-medium text-secondary hover:text-secondary-bright cursor-pointer" data-id="${escapeHtml(r.id)}">View Details</button>
              <span class="text-gray-600">·</span>
              <button class="chat-view-twin text-[10px] uppercase tracking-wider font-medium text-gray-300 hover:text-white cursor-pointer" data-id="${escapeHtml(r.id)}">3D Tour</button>
              <span class="text-gray-600">·</span>
              <button class="chat-book-tour text-[10px] uppercase tracking-wider font-medium text-gray-300 hover:text-white cursor-pointer" data-id="${escapeHtml(r.id)}" data-title="${escapeHtml(r.title)}">Book Tour</button>
            </div>
          </div>
        `).join('')}
        ${advisor ? `
          <button class="chat-contact-advisor w-full mt-1 py-2 rounded border border-secondary/35 bg-secondary/10 hover:bg-secondary/20 text-[11px] text-secondary font-medium transition-colors cursor-pointer" data-advisor-id="${escapeHtml(advisor.id)}">
            Speak with ${escapeHtml(advisor.name)}
          </button>
        ` : ''}
      </div>
    `;
  }

  function render() {
    container.innerHTML = `
      <div class="fixed bottom-5 right-5 z-50 flex flex-col items-end">
        ${isOpen ? `
          <section class="w-[calc(100vw-2.5rem)] sm:w-[390px] h-[540px] max-h-[80vh] mb-3 rounded-lg bg-surface-low border border-white/15 shadow-2xl flex flex-col overflow-hidden" aria-label="Property Advisor Chat">
            <header class="px-4 py-3.5 border-b border-white/10 bg-surface-high flex items-center justify-between">
              <div>
                <p class="font-display text-base font-medium text-white leading-tight">Property Advisor</p>
                <p class="text-[10px] uppercase tracking-[0.14em] text-secondary">Preference Matching</p>
              </div>
              <button id="chat-close-btn" class="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer" aria-label="Close advisor chat">
                <span class="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            ${renderPrefChips()}

            <div id="chat-messages" class="flex-1 overflow-y-auto p-4 space-y-3.5">
              ${messages.map(m => `
                <div class="flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}">
                  <div class="${m.role === 'user'
                    ? 'max-w-[82%] bg-secondary text-[#15120d] rounded-md px-3.5 py-2 text-xs font-medium'
                    : 'w-full max-w-[96%] bg-surface-high/90 text-primary/90 border border-white/8 rounded-md px-3.5 py-2.5 text-xs leading-relaxed'}">
                    <p>${renderText(m.text)}</p>
                    ${m.role === 'assistant' ? renderRecommendations(m.recommendations, m.advisor) : ''}
                  </div>
                </div>
              `).join('')}
              ${isLoading ? `
                <div class="flex justify-start">
                  <div class="bg-surface-high border border-white/8 rounded-md px-3.5 py-2 text-xs text-gray-400">
                    Ranking matches...
                  </div>
                </div>
              ` : ''}
            </div>

            <div class="px-3 py-2 border-t border-white/10 flex gap-1.5 overflow-x-auto bg-surface">
              ${followUps.map(s => `
                <button class="chat-suggestion shrink-0 text-[10px] px-2.5 py-1 rounded border border-white/15 text-gray-300 hover:border-secondary hover:text-secondary transition-colors cursor-pointer" data-prompt="${escapeHtml(s)}">
                  ${escapeHtml(s)}
                </button>
              `).join('')}
            </div>

            <form id="chat-form" class="p-3 border-t border-white/10 bg-surface-high flex gap-2">
              <input
                type="text"
                id="chat-input"
                placeholder="e.g. Waterfront in Miami under $15M..."
                class="flex-1 bg-surface border border-white/15 rounded px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-secondary focus:outline-none"
                autocomplete="off"
              >
              <button type="submit" class="btn-primary px-3.5 py-2 text-[11px]" ${isLoading ? 'disabled' : ''}>
                Send
              </button>
            </form>
          </section>
        ` : ''}

        <button
          id="chat-toggle-btn"
          class="btn-primary px-4 py-3 text-[11px] font-semibold shadow-2xl flex items-center gap-2"
          aria-expanded="${isOpen}"
          aria-label="Open Property Advisor"
        >
          <span class="material-symbols-outlined text-[18px]">${isOpen ? 'close' : 'chat'}</span>
          <span>${isOpen ? 'Close' : 'Ask Advisor'}</span>
        </button>
      </div>
    `;

    const msgBox = container.querySelector('#chat-messages');
    if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

    container.querySelector('#chat-toggle-btn')?.addEventListener('click', () => {
      isOpen = !isOpen;
      render();
      if (isOpen) container.querySelector('#chat-input')?.focus();
    });

    container.querySelector('#chat-close-btn')?.addEventListener('click', () => {
      isOpen = false;
      render();
    });

    container.querySelector('#chat-reset-btn')?.addEventListener('click', () => {
      preferences = null;
      followUps = STARTER_PROMPTS.slice(0, 3);
      messages = [
        {
          role: 'assistant',
          text: 'Preferences cleared. Tell me your new budget, location, or home style and I will suggest the best matches.',
          recommendations: [],
          advisor: null
        }
      ];
      render();
    });

    container.querySelectorAll('.chat-suggestion').forEach(btn => {
      btn.addEventListener('click', () => sendMessage(btn.getAttribute('data-prompt')));
    });

    container.querySelectorAll('.chat-view-prop').forEach(btn => {
      btn.addEventListener('click', () => {
        store.setRoute('property-detail', btn.getAttribute('data-id'));
        isOpen = false;
        render();
      });
    });

    container.querySelectorAll('.chat-view-twin').forEach(btn => {
      btn.addEventListener('click', () => {
        store.setRoute('digital-twin', btn.getAttribute('data-id'));
        isOpen = false;
        render();
      });
    });

    container.querySelectorAll('.chat-book-tour').forEach(btn => {
      btn.addEventListener('click', () => {
        store.openModal('book-tour', {
          propertyId: btn.getAttribute('data-id'),
          propertyTitle: btn.getAttribute('data-title')
        });
      });
    });

    container.querySelectorAll('.chat-contact-advisor').forEach(btn => {
      btn.addEventListener('click', () => {
        const adv = advisors.find(a => a.id === btn.getAttribute('data-advisor-id')) || advisors[0];
        store.openModal('contact-advisor', { advisor: adv });
      });
    });

    container.querySelector('#chat-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const input = container.querySelector('#chat-input');
      const val = (input?.value || '').trim();
      if (!val || isLoading) return;
      input.value = '';
      sendMessage(val);
    });
  }

  async function sendMessage(text) {
    messages.push({ role: 'user', text });
    isLoading = true;
    render();

    const result = await chatService.recommend(text, preferences, store.state.properties);
    preferences = result.extractedPreferences || preferences;
    followUps = result.followUpSuggestions?.length ? result.followUpSuggestions : STARTER_PROMPTS.slice(0, 3);

    messages.push({
      role: 'assistant',
      text: result.reply,
      recommendations: result.recommendations || [],
      advisor: result.advisor || null
    });

    isLoading = false;
    render();
    container.querySelector('#chat-input')?.focus();
  }

  render();
}
