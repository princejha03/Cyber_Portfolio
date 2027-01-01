const LEAF = 'M0 0C-7-14-31-21-31-39C-31-53-10-57 0-43C10-57 31-53 31-39C31-21 7-14 0 0Z';
const COLORS = ['#6fd08c', '#f08a3c', '#9b5de0', '#f0475a', '#d9ae55'];

/** Rising embers and drifting clovers. Runs only while the hero is on screen. */
export function initMana(canvas) {
  const context = canvas?.getContext('2d');
  if (!context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const leaf = new Path2D(LEAF);
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;
  let inView = true;

  const spawn = (anywhere) => ({
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : height + 20,
    speed: 14 + Math.random() * 34,
    size: 1 + Math.random() * 2.2,
    phase: Math.random() * Math.PI * 2,
    clover: Math.random() < 0.16,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  });
  let motes = [];

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    motes = Array.from({ length: width < 700 ? 28 : 60 }, () => spawn(true));
  };

  const draw = (time) => {
    const step = Math.min((time - last) / 1000, 0.05);
    last = time;
    context.clearRect(0, 0, width, height);
    motes.forEach((mote, index) => {
      mote.y -= mote.speed * step;
      const x = mote.x + Math.sin(time / 1400 + mote.phase) * 18;
      if (mote.y < -30) motes[index] = spawn(false);
      context.globalAlpha = Math.max(0, Math.min(1, mote.y / height)) * 0.75;
      context.fillStyle = mote.color;
      if (mote.clover) {
        context.save();
        context.translate(x, mote.y);
        context.rotate(time / 2600 + mote.phase);
        context.scale(0.07 * mote.size, 0.07 * mote.size);
        for (let i = 0; i < 4; i += 1) {
          context.fill(leaf);
          context.rotate(Math.PI / 2);
        }
        context.restore();
      } else {
        context.beginPath();
        context.arc(x, mote.y, mote.size, 0, Math.PI * 2);
        context.fill();
      }
    });
    frame = requestAnimationFrame(draw);
  };

  const update = () => {
    cancelAnimationFrame(frame);
    if (inView && !document.hidden && !document.body.classList.contains('calm')) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  };

  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', update);
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  }).observe(canvas);
}
