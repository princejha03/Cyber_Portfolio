import { smoothly } from './effects.js';

const STORAGE_KEY = 'prince-jha-orbs';

export function initOrbs(onComplete) {
  let collected = [];
  try {
    collected = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]').filter((id) => Number.isInteger(id));
  } catch {
    collected = [];
  }
  const valid = new Set([1, 2, 3, 4, 5, 6, 7]);
  collected = collected.filter((id) => valid.has(id));

  const count = document.querySelector('#orb-count');
  const counter = document.querySelector('.orb-counter');
  const toast = document.querySelector('#toast');
  const wish = document.querySelector('#wish-lock');

  const render = () => {
    document.querySelectorAll('[data-orb-id]').forEach((orb) => {
      orb.classList.toggle('collected', collected.includes(Number(orb.dataset.orbId)));
    });
    count.textContent = `${collected.length}/7`;
    counter.setAttribute('aria-label', `${collected.length} of 7 clovers collected`);
  };

  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(collected)); } catch { /* Storage is optional. */ }
  };

  const announce = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2600);
  };

  const collect = (id) => {
    if (!valid.has(id) || collected.includes(id)) return;
    collected.push(id);
    save();
    render();
    if (collected.length === 7) {
      wish.classList.add('unlocked');
      announce('All seven clovers found. The fifth leaf awakens.');
      if (onComplete) onComplete();
    } else {
      announce(`Clover ${id} collected, ${collected.length} of 7`);
    }
  };

  document.querySelectorAll('[data-orb-id]').forEach((orb) => {
    orb.addEventListener('click', () => collect(Number(orb.dataset.orbId)));
  });

  document.querySelector('#skip-game').addEventListener('click', (event) => {
    const button = event.currentTarget;
    const skipped = button.getAttribute('aria-pressed') === 'true';
    smoothly(() => {
      button.setAttribute('aria-pressed', String(!skipped));
      button.textContent = skipped ? 'Hide clovers' : 'Show clovers';
      document.querySelectorAll('[data-orb-id]').forEach((orb) => {
        orb.style.display = skipped ? '' : 'none';
      });
    });
  });

  render();
  if (collected.length === 7) wish.classList.add('unlocked');

  return { collect };
}
