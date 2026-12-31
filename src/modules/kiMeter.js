const CHARGE_MS = 1400;

export function initKiMeter(onCharge) {
  const button = document.querySelector('#ki-button');
  const fill = document.querySelector('#ki-fill');
  const label = document.querySelector('#ki-label');
  let charge = 0;
  let frame = 0;
  let complete = false;
  let last = 0;

  const draw = (time) => {
    charge = Math.min(100, charge + (Math.max(0, time - last) / CHARGE_MS) * 100);
    last = time;
    fill.style.width = `${charge}%`;
    label.textContent = `${Math.round(charge)}%`;
    button.classList.toggle('charging', charge > 20);
    if (charge >= 100 && !complete) {
      complete = true;
      cancelAnimationFrame(frame);
      onCharge();
      setTimeout(() => {
        charge = 0;
        complete = false;
        fill.style.width = '0';
        label.textContent = '0%';
        button.classList.remove('charging');
      }, 1200);
      return;
    }
    if (charge < 100) frame = requestAnimationFrame(draw);
  };

  const start = (event) => {
    event.preventDefault();
    if (complete) return;
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(draw);
  };
  const stop = () => cancelAnimationFrame(frame);

  button.addEventListener('pointerdown', start);
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointerleave', stop);
  button.addEventListener('keydown', (event) => {
    if (event.code === 'Space' && !event.repeat) start(event);
  });
  button.addEventListener('keyup', (event) => {
    if (event.code === 'Space') stop();
  });
}
