export function initScouter() {
  const shell = document.querySelector('#portrait-shell');
  if (!shell) return;
  let timer;
  const scan = () => {
    clearTimeout(timer);
    shell.classList.remove('scanning');
    void shell.offsetWidth;
    shell.classList.add('scanning');
    timer = setTimeout(() => shell.classList.remove('scanning'), 1250);
  };
  shell.addEventListener('click', scan);
  shell.addEventListener('pointerenter', scan);
}
