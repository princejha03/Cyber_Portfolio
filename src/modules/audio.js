export function initAudio() {
  const button = document.querySelector('#audio-toggle');
  let context;
  let enabled = false;

  const blip = (frequency = 320) => {
    if (!enabled) return;
    context ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.08);
  };

  button.addEventListener('click', () => {
    enabled = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
    if (enabled) blip();
  });
  document.querySelectorAll('.button, .orb, .pipeline-stage, .triage-step').forEach((element) => {
    element.addEventListener('click', () => blip(420));
  });
  return { blip };
}
