/** Render the arcs and move the shared scene along as each one scrolls past. */
export function initTale(arcs) {
  const stage = document.querySelector('#tale-stage');
  const list = document.querySelector('#tale-steps');
  if (!stage || !list) return;

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };

  const steps = arcs.map((arc, index) => {
    const step = element('li', 'tale-step', '');
    step.dataset.scene = String(index + 1);
    const real = element('p', 'tale-real', arc.real);
    real.prepend(element('b', '', 'In real life'));
    const link = element('a', 'text-link', arc.label);
    link.href = arc.href;
    step.append(element('h3', '', arc.title), element('p', 'tale-line', arc.tale), real, link);
    list.append(step);
    return step;
  });

  const show = (step) => {
    stage.dataset.scene = step.dataset.scene;
    steps.forEach((other) => other.classList.toggle('current', other === step));
  };
  show(steps[0]);

  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) show(entry.target);
    });
  }, { rootMargin: '-58% 0px -41%' });
  steps.forEach((step) => observer.observe(step));
}
