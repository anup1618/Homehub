/**
 * Lightweight 3D perspective tilt + specular sheen for cards, plus
 * scroll-triggered reveal animation. Respects prefers-reduced-motion.
 */
export function attachCardTilt(container, selector = '.tilt-3d') {
  if (!container) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia?.('(pointer: coarse)').matches) return;

  container.querySelectorAll(selector).forEach(card => {
    if (card.dataset.tiltBound === '1') return;
    card.dataset.tiltBound = '1';

    let glare = card.querySelector('.tilt-glare');
    if (!glare) {
      glare = document.createElement('div');
      glare.className = 'tilt-glare pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300';
      if (getComputedStyle(card).position === 'static') {
        card.style.position = 'relative';
      }
      card.appendChild(glare);
    }

    card.addEventListener('pointermove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 8;
      const rotX = (0.5 - y) * 7;
      card.style.transform = `perspective(1100px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
      glare.style.opacity = '1';
      glare.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(198, 165, 110, 0.16), transparent 55%)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
      glare.style.opacity = '0';
    });
  });
}

export function attachScrollReveals(container) {
  if (!container) return;
  const items = container.querySelectorAll('.reveal-up');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  items.forEach(el => io.observe(el));
}
