import { createAnswers } from './chatAnswers.js';

const SUGGESTIONS = ['Who is Prince?', 'What are the main skills?', 'Tell me about the projects', 'How do I get in touch?'];

export function initChat(content) {
  const guide = document.querySelector('#guide');
  if (!guide) return;
  const figure = guide.querySelector('#guide-figure');
  const panel = guide.querySelector('#chat-panel');
  const log = guide.querySelector('#chat-log');
  const form = guide.querySelector('#chat-form');
  const input = guide.querySelector('#chat-input');
  const chips = guide.querySelector('#chat-chips');
  const pupils = guide.querySelector('.squire-pupils');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const answer = createAnswers(content);
  let greeted = false;
  let talkTimer;
  let replyTimer;
  let pending = null;
  let awakenTimer;
  let reactTimer;

  const talk = (length) => {
    clearTimeout(talkTimer);
    guide.classList.add('talking');
    talkTimer = setTimeout(() => guide.classList.remove('talking'), Math.min(3200, 500 + length * 18));
  };

  // Everything goes through textContent, so typed text can never become markup.
  const addMessage = (text, from, actions = []) => {
    const message = document.createElement('div');
    message.className = `chat-message from-${from}`;
    const body = document.createElement('p');
    body.textContent = text;
    message.append(body);
    actions.forEach(({ label, href, download }) => {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      if (download) link.download = '';
      if (href.startsWith('#')) {
        link.addEventListener('click', () => {
          if (window.matchMedia('(max-width: 680px)').matches) close(false);
        });
      }
      message.append(link);
    });
    log.append(message);
    log.scrollTop = from === 'page' ? message.offsetTop - 12 : log.scrollHeight;
  };

  const finishReply = () => {
    if (!pending) return;
    clearTimeout(replyTimer);
    const reply = pending;
    pending = null;
    guide.classList.remove('thinking');
    addMessage(reply.text, 'page', reply.links);
    talk(reply.text.length);
  };

  const ask = (question) => {
    finishReply();
    addMessage(question, 'visitor');
    pending = answer(question);
    guide.classList.remove('talking');
    guide.classList.add('thinking');
    replyTimer = setTimeout(finishReply, reduced.matches ? 0 : 650);
  };

  const open = () => {
    guide.classList.add('open');
    guide.classList.remove('beckoning');
    figure.setAttribute('aria-expanded', 'true');
    figure.setAttribute('aria-label', 'Close chat with Page, the portfolio guide');
    if (!greeted) {
      greeted = true;
      const hello = 'Hello! I\'m Page, keeper of this grimoire. I can answer questions using what\'s written on this site.';
      addMessage(hello, 'page');
      talk(hello.length);
    }
    input.focus({ preventScroll: true });
  };

  function close(returnFocus = true) {
    guide.classList.remove('open');
    figure.setAttribute('aria-expanded', 'false');
    figure.setAttribute('aria-label', 'Chat with Page, the portfolio guide');
    if (returnFocus) figure.focus({ preventScroll: true });
  }

  SUGGESTIONS.forEach((question) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = question;
    chip.addEventListener('click', () => ask(question));
    chips.append(chip);
  });

  figure.addEventListener('click', () => (guide.classList.contains('open') ? close() : open()));
  guide.querySelector('#chat-close').addEventListener('click', () => close());
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = '';
    ask(question);
  });

  /** The squire's shadow form, earned by filling the mana meter. */
  const awaken = () => {
    clearTimeout(awakenTimer);
    guide.classList.add('awakened');
    awakenTimer = setTimeout(() => guide.classList.remove('awakened'), 15000);
  };

  // One short invitation per visit, after the intro has finished.
  let invited = false;
  try { invited = sessionStorage.getItem('portfolio-guide-invited') === '1'; } catch { /* Storage is optional. */ }
  if (!invited) {
    setTimeout(() => {
      if (guide.classList.contains('open')) return;
      guide.classList.add('beckoning');
      try { sessionStorage.setItem('portfolio-guide-invited', '1'); } catch { /* Storage is optional. */ }
      setTimeout(() => guide.classList.remove('beckoning'), 7000);
    }, 7000);
  }

  // The eyes follow the pointer.
  if (!reduced.matches && window.matchMedia('(hover: hover)').matches) {
    let queued = false;
    window.addEventListener('pointermove', ({ clientX, clientY }) => {
      if (queued || document.body.classList.contains('calm')) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const box = figure.getBoundingClientRect();
        const angle = Math.atan2(clientY - (box.top + box.height * 0.38), clientX - (box.left + box.width / 2));
        pupils.style.transform = `translate(${Math.cos(angle) * 1.7}px, ${Math.sin(angle) * 1.7}px)`;
      });
    }, { passive: true });
  }

  /** Jump for a right answer, shake the head for a wrong one. */
  const react = (happy) => {
    clearTimeout(reactTimer);
    guide.classList.remove('cheering', 'doubting');
    void figure.offsetWidth;
    guide.classList.add(happy ? 'cheering' : 'doubting');
    reactTimer = setTimeout(() => guide.classList.remove('cheering', 'doubting'), 1300);
  };

  return { awaken, react };
}
