const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Cross-fade a DOM change where View Transitions are supported. */
export function smoothly(change) {
  if (reduced.matches || !document.startViewTransition) {
    change();
    return;
  }
  // A newer transition may skip this one; the DOM change still applies.
  document.startViewTransition(change).ready.catch(() => {});
}

/** Full-screen five-leaf bloom. */
export function burst() {
  const element = document.querySelector('#burst');
  if (!element || reduced.matches || document.body.classList.contains('calm')) return;
  element.classList.remove('active');
  void element.offsetWidth;
  element.classList.add('active');
  setTimeout(() => element.classList.remove('active'), 1550);
}

/** Tilt the grimoire covers towards the mouse. */
export function initTilt(selector) {
  if (reduced.matches || !window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll(selector).forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (document.body.classList.contains('calm')) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--tilt-y', `${((event.clientX - box.left) / box.width - 0.5) * 4}deg`);
      card.style.setProperty('--tilt-x', `${(0.5 - (event.clientY - box.top) / box.height) * 3}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    });
  });
}
