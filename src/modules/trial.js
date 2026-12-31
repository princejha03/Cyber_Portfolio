const SVG = 'http://www.w3.org/2000/svg';

const element = (tag, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

const clover = () => {
  const svg = document.createElementNS(SVG, 'svg');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', '#clover');
  svg.append(use);
  return svg;
};

const verdictName = (real) => (real ? 'Real vulnerability' : 'False positive');

function rank(score, total) {
  if (score === total) return ['Captain', 'A perfect trial. Nothing gets past you, and you don\'t cry wolf either.'];
  if (score >= Math.ceil(total * 0.6)) return ['Knight', 'A sharp eye. The ones that got away are worth a second look.'];
  return ['Squire', 'Every captain started here. The reasoning matters more than the score.'];
}

/** "Real or false positive?": judge each finding, then see the reasoning. */
export function initTrial(rounds, { onAnswer, onPerfect }) {
  const board = document.querySelector('#trial-board');
  if (!board) return;
  let index = 0;
  let results = [];

  const progress = () => {
    const list = element('div', 'trial-progress');
    list.setAttribute('role', 'img');
    list.setAttribute('aria-label', `${results.filter(Boolean).length} right so far, ${results.length} of ${rounds.length} answered`);
    rounds.forEach((_, position) => {
      const mark = clover();
      if (position < results.length) mark.classList.add(results[position] ? 'right' : 'wrong');
      else if (position === index) mark.classList.add('now');
      list.append(mark);
    });
    return list;
  };

  const codeBlock = (round) => {
    const block = element('pre', 'trial-code');
    block.tabIndex = 0;
    block.setAttribute('aria-label', `Code from ${round.where}`);
    const code = element('code');
    round.code.forEach((text, position) => {
      const line = element('span', position + 1 === round.line ? 'line key' : 'line', text || ' ');
      code.append(line);
    });
    block.append(code);
    return block;
  };

  const showRound = (moveFocus) => {
    const round = rounds[index];
    const top = element('div', 'trial-top');
    const heading = element('h3', '', `Finding ${index + 1} of ${rounds.length}: ${round.rule}`);
    heading.tabIndex = -1;
    top.append(heading, progress());

    const meta = element('p', 'trial-meta', `Scanner severity: ${round.severity}. File: ${round.where}`);
    const choices = element('div', 'trial-choices');
    const outcome = element('div', 'trial-outcome');
    outcome.setAttribute('role', 'status');

    const answer = (choice) => {
      const correct = choice === round.real;
      results.push(correct);
      board.classList.add('answered');
      choices.querySelectorAll('button').forEach((button) => {
        button.disabled = true;
        if ((button.dataset.real === 'true') === round.real) button.classList.add('truth');
      });
      top.querySelector('.trial-progress').replaceWith(progress());

      const verdict = element('div', correct ? 'trial-verdict right' : 'trial-verdict wrong');
      verdict.append(
        element('strong', '', `${correct ? 'Correct.' : 'Not this time.'} ${verdictName(round.real)}.`),
        element('p', '', round.why),
        element('p', 'trial-tip', round.tip),
      );
      outcome.append(verdict);
      const next = element('button', 'button button-primary', index + 1 < rounds.length ? 'Next finding' : 'See my result');
      next.type = 'button';
      next.addEventListener('click', () => {
        index += 1;
        if (index < rounds.length) showRound(true);
        else showResult();
      });
      outcome.after(next);
      next.focus({ preventScroll: true });
      onAnswer?.(correct);
    };

    [false, true].forEach((real) => {
      const button = element('button', 'trial-choice', verdictName(real));
      button.type = 'button';
      button.dataset.real = String(real);
      button.addEventListener('click', () => answer(real), { once: true });
      choices.append(button);
    });

    board.classList.remove('answered', 'finished');
    board.replaceChildren(top, meta, codeBlock(round), choices, outcome);
    if (moveFocus) {
      heading.focus({ preventScroll: true });
      if (board.getBoundingClientRect().top < 80) board.scrollIntoView();
    }
  };

  const showResult = () => {
    const score = results.filter(Boolean).length;
    const [title, message] = rank(score, rounds.length);
    const heading = element('h3', '', `${score} of ${rounds.length}. You are a ${title}.`);
    heading.tabIndex = -1;
    const marks = progress();
    const note = element('p', 'trial-message', message);
    const actions = element('div', 'trial-actions');

    const share = element('button', 'button button-primary', 'Share my score');
    share.type = 'button';
    const status = element('p', 'trial-status');
    status.setAttribute('role', 'status');
    share.addEventListener('click', async () => {
      const url = `${location.origin}${location.pathname}#trial`;
      const text = `I got ${score} of ${rounds.length} on "Real or false positive?", an AppSec game by Prince Jha. Can you beat it?`;
      try {
        if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
          await navigator.share({ text, url });
        } else {
          await navigator.clipboard.writeText(`${text} ${url}`);
          status.textContent = 'Copied. Paste it anywhere.';
        }
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = `Your browser blocked copying. Here is the text: ${text} ${url}`;
      }
    });

    const again = element('button', 'button', 'Play again');
    again.type = 'button';
    again.addEventListener('click', () => {
      index = 0;
      results = [];
      showRound(true);
    });
    const learn = element('a', 'text-link', 'See how Prince triages findings');
    learn.href = '#triage';
    actions.append(share, again, learn);

    board.classList.add('finished');
    board.replaceChildren(marks, heading, note, actions, status);
    heading.focus({ preventScroll: true });
    if (board.getBoundingClientRect().top < 80) board.scrollIntoView();
    if (score === rounds.length) onPerfect?.();
  };

  showRound(false);
}
