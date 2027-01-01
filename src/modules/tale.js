/** Render the arcs as a list with one open at a time; opening one changes the shared scene. */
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
    const heading = element('h3', '', '');
    const button = element('button', '', arc.title);
    button.type = 'button';
    button.setAttribute('aria-controls', `tale-arc-${index + 1}`);
    button.addEventListener('click', () => show(step));
    heading.append(button);
    const body = element('div', 'tale-body', '');
    body.id = `tale-arc-${index + 1}`;
    const inner = element('div', '', '');
    inner.append(element('p', 'tale-line', arc.tale), real, link);
    body.append(inner);
    step.append(heading, body);
    list.append(step);
    return step;
  });

  const show = (step) => {
    stage.dataset.scene = step.dataset.scene;
    steps.forEach((other) => {
      other.classList.toggle('current', other === step);
      other.querySelector('button').setAttribute('aria-expanded', String(other === step));
    });
  };
  show(steps[0]);
}
