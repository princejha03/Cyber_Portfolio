export function initReveal() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((item) => {
    const siblings = [...item.parentElement.children].filter((child) => child.classList.contains('reveal'));
    item.style.setProperty('--delay', `${(siblings.indexOf(item) % 4) * 110}ms`);
    observer.observe(item);
  });
}

export function initNav() {
  const topbar = document.querySelector('#topbar');
  const links = [...document.querySelectorAll('.nav-links a')];
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('#nav-links');
  window.addEventListener('scroll', () => topbar.classList.toggle('scrolled', window.scrollY > 20), { passive: true });
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    menu.classList.toggle('open', !open);
  });
  links.forEach((link) => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
  }));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          document.body.dataset.chapter = entry.target.id;
          links.forEach((link) => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-40% 0px -55%' });
    document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section));
  }
}
