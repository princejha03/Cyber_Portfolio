import workflow from '../../.github/workflows/ci.yml?raw';
import { snippet, stages } from './pipelineConfig.js';

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

const element = (tag, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

/** `status.runs` is the public Actions URL and `status.live` says whether the site is deployed. */
export function initPipeline(status) {
  const container = document.querySelector('#pipeline');
  const panel = document.querySelector('#pipeline-panel');
  if (!container || !panel) return;
  container.classList.add('reveal');

  const show = (stage) => {
    const isDeploy = stage.name === 'Deploy';
    const text = element('div', 'pipeline-about');
    text.append(element('h3', '', stage.name), element('p', '', stage.about));
    let note = status.runs ? 'Runs on every push to GitHub.' : 'Set to run on every push once this code is on GitHub.';
    if (isDeploy) note = status.live ? 'Live: this page was published by this step.' : 'Not live yet. This step is skipped until a host is connected.';
    text.append(element('p', isDeploy && !status.live ? 'pipeline-note waiting' : 'pipeline-note', note));
    if (status.runs) {
      const link = element('a', 'text-link', 'See the real runs');
      link.href = status.runs;
      link.rel = 'noopener noreferrer';
      link.target = '_blank';
      text.append(link);
    }
    const code = element('pre', 'pipeline-code');
    code.tabIndex = 0;
    code.setAttribute('aria-label', `Workflow config for ${stage.name}`);
    code.append(element('code', '', snippet(workflow, stage)));
    panel.replaceChildren(text, code);
  };

  const buttons = stages.map((stage, index) => {
    const button = element('button', 'pipeline-stage');
    button.type = 'button';
    button.style.setProperty('--delay', `${index * 180}ms`);
    button.setAttribute('aria-controls', 'pipeline-panel');
    if (stage.name === 'Deploy' && !status.live) button.classList.add('waiting');
    button.append(element('span', '', NUMERALS[index]), element('b', '', stage.name), element('small', '', stage.tool));
    button.addEventListener('click', () => {
      select(button);
      show(stage);
    });
    container.append(button);
    return button;
  });

  function select(active) {
    buttons.forEach((button) => {
      button.classList.toggle('active', button === active);
      button.setAttribute('aria-pressed', String(button === active));
    });
  }

  select(buttons[0]);
  show(stages[0]);
}
