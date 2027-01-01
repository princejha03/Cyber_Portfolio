import '@fontsource-variable/grenze-gotisch';
import '@fontsource/alegreya-sans/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import './styles/base.css';
import './styles/components.css';
import './styles/tale.css';
import './styles/chat.css';
import './styles/trial.css';
import './styles/pipeline.css';
import './styles/scene.css';
import content from './data/content.json';
import { initReveal, initNav } from './modules/motion.js';
import { given } from './modules/given.js';
import { initScouter } from './modules/scouter.js';
import { initOrbs } from './modules/orbs.js';
import { initKiMeter } from './modules/kiMeter.js';
import { initPipeline } from './modules/pipeline.js';
import { initTerminal } from './modules/terminal.js';
import { initAudio } from './modules/audio.js';
import { initChat } from './modules/chat.js';
import { initTale } from './modules/tale.js';
import { initTrial } from './modules/trial.js';
import { initMana } from './modules/mana.js';
import { burst, initTilt, smoothly } from './modules/effects.js';

const intro = document.querySelector('#cinematic-intro');
const introSkip = document.querySelector('#intro-skip');
let introTimer;

const closeIntro = (restoreFocus = true) => {
  if (!intro) return;
  clearTimeout(introTimer);
  intro.classList.add('complete');
  document.body.style.overflow = '';
  intro.setAttribute('aria-hidden', 'true');
  try { sessionStorage.setItem('portfolio-intro-seen', '1'); } catch { /* Storage is optional. */ }
  if (restoreFocus) document.querySelector('.hero-actions a')?.focus({ preventScroll: true });
  window.setTimeout(() => intro.remove(), 720);
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let seenIntro = false;
try { seenIntro = sessionStorage.getItem('portfolio-intro-seen') === '1'; } catch { /* Storage is optional. */ }

if (intro && seenIntro) {
  closeIntro(false);
} else if (intro) {
  document.body.style.overflow = 'hidden';
  introSkip.focus();
  introSkip.addEventListener('click', closeIntro);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeIntro();
    if (event.key === 'Tab' && !intro.classList.contains('complete')) {
      event.preventDefault();
      introSkip.focus();
    }
  });
  introTimer = window.setTimeout(() => {
    closeIntro();
  }, reducedMotion ? 700 : 4300);
}

initTale(content.tale);
initNav();
initScouter();
initPipeline({ ...content.pipeline, live: import.meta.env.SITE_LIVE });
initAudio();

const orbs = initOrbs(() => {
  document.querySelector('#wish-lock').classList.add('unlocked');
  burst();
});

document.querySelector('#calm-toggle').addEventListener('click', (event) => {
  const button = event.currentTarget;
  smoothly(() => {
    const calm = document.body.classList.toggle('calm');
    button.setAttribute('aria-pressed', String(calm));
  });
});

document.querySelector('#copy-email').addEventListener('click', async (event) => {
  const email = event.currentTarget.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    event.currentTarget.textContent = 'Email copied';
  } catch {
    window.location.href = `mailto:${email}`;
  }
});

document.querySelector('#skills-grid').innerHTML = content.skills.map((skill) => `
  <article class="skill-card reveal">
    <h3>${skill.group}</h3>
    <p class="level">${skill.level}</p>
    <div class="skill-items">${skill.items.map((item) => `<span>${item}</span>`).join('')}</div>
    <div class="meter" role="img" aria-label="${skill.level} proficiency"><span data-fill="${skill.fill}"></span></div>
  </article>
`).join('');
// Set through the CSSOM: the CSP blocks inline style attributes.
document.querySelectorAll('#skills-grid [data-fill]').forEach((bar) => {
  bar.style.setProperty('--fill', `${bar.dataset.fill}%`);
});

document.querySelector('#timeline').innerHTML = content.experience.map((item) => `
  <article class="experience-card reveal">
    <time>${item.period}</time>
    <h3>${item.role}</h3>
    <h4>${item.org}</h4>
    <ul>${item.points.map((point) => `<li>${point}</li>`).join('')}</ul>
  </article>
`).join('');

const triageOutput = document.querySelector('#triage-output');
const renderTriage = (index) => {
  const item = content.triage[index];
  triageOutput.innerHTML = `<strong>${item.label}</strong><p>${item.body}</p>`;
};
renderTriage(0);
document.querySelectorAll('.triage-step').forEach((step) => {
  step.addEventListener('click', () => {
    document.querySelectorAll('.triage-step').forEach((button) => {
      button.classList.remove('active');
      button.setAttribute('aria-selected', 'false');
    });
    step.classList.add('active');
    step.setAttribute('aria-selected', 'true');
    renderTriage(Number(step.dataset.step));
  });
});

document.querySelector('#project-grid').innerHTML = content.projects.map((project) => `
  <article class="project-card reveal">
    <svg class="card-emblem" aria-hidden="true"><use href="#clover" /></svg>
    <span class="tag">${project.tag}</span>
    <h3>${project.title}</h3>
    <dl><dt>Problem</dt><dd>${project.problem}</dd></dl>
    <dl><dt>Approach</dt><dd>${project.approach}</dd></dl>
    ${given(project.findings) && `<dl><dt>Evidence</dt><dd>${project.findings}</dd></dl>`}
    ${given(project.limitations) && `<dl><dt>Limits</dt><dd>${project.limitations}</dd></dl>`}
    <div class="project-tech">${project.tech.map((tech) => `<span>${tech}</span>`).join('')}</div>
    ${given(project.repo) && `<a href="${project.repo}" rel="noopener noreferrer" target="_blank">View repository ↗</a>`}
  </article>
`).join('');

document.querySelector('#side-quests').innerHTML = content.sideQuests.map((quest) => `
  <article class="side-card reveal">
    <h3>${quest.title}</h3><p>${quest.detail}</p><small>${quest.tech.join(', ')}</small>
  </article>
`).join('');

const headers = [
  ['Content-Security-Policy', "default-src 'self'; script-src 'self'; no unsafe-inline"],
  ['Strict-Transport-Security', '63072000 seconds · includeSubDomains'],
  ['X-Content-Type-Options', 'nosniff'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Permissions-Policy', 'Camera, mic, geolocation disabled'],
  ['Cross-Origin-Opener-Policy', 'same-origin'],
  ['Cross-Origin-Resource-Policy', 'same-origin'],
];
document.querySelector('#header-list').innerHTML = headers.map(([name, value]) => `
  <div class="header-row reveal"><b>${name}</b><span>${value}</span></div>
`).join('');

document.querySelector('#achievement-grid').innerHTML = content.achievements.map((item) => `
  <article class="achievement-card reveal">
    <span class="kind">${item.kind}</span>
    <h3>${item.title}</h3>
    <p>${item.detail}</p>
    ${given(item.need) && `<p>${item.need}</p>`}
  </article>
`).join('');

const profiles = [['LinkedIn', content.identity.linkedin], ['GitHub', content.identity.github]].filter(([, url]) => given(url));
document.querySelector('#profile-links').innerHTML = profiles.map(([name, url]) => `
  <a class="text-link" href="${url}" rel="noopener noreferrer" target="_blank">${name} ↗</a>
`).join('');

// Must run after all .reveal cards above are rendered.
initReveal();
initTilt('.project-card');

const guide = initChat(content);
initTrial(content.trial, {
  onAnswer: (correct) => guide?.react(correct),
  onPerfect: () => {
    burst();
    guide?.awaken();
  },
});
initTerminal(content, () => orbs.collect(7));
initKiMeter(() => {
  // The shadow's eyes stay lit for the rest of the visit.
  document.querySelector('#hero').classList.add('awake');
  burst();
  guide?.awaken();
  document.querySelector('#skills-grid').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  orbs.collect(6);
});

const hero = document.querySelector('#hero');
let flareTimer;
document.querySelector('#portrait-shell').addEventListener('click', () => {
  clearTimeout(flareTimer);
  hero.classList.add('flare');
  flareTimer = setTimeout(() => hero.classList.remove('flare'), 3200);
});

initMana(document.querySelector('#energy-canvas'));
