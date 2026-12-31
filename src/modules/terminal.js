import { given } from './given.js';

export function initTerminal(content, onHiddenOrb) {
  const form = document.querySelector('#terminal-form');
  const input = document.querySelector('#terminal-input');
  const output = document.querySelector('#terminal-output');

  const print = (text, type = '') => {
    const line = document.createElement('div');
    line.className = type;
    line.textContent = text;
    output.append(line);
    output.scrollTop = output.scrollHeight;
  };

  print('Static demo shell. Nothing here runs for real.');
  print('Type "help" for commands.');

  const commands = {
    help: 'help  whoami  skills  projects  experience  nmap portfolio.local\ncurl -I /  pipeline  contact  clovers  clear',
    whoami: `${content.identity.name} // ${content.identity.title}\nFocus: OWASP Top 10, SAST/SCA triage, vulnerability assessment`,
    skills: content.skills.map((skill) => `${skill.group}: ${skill.level} — ${skill.items.join(', ')}`).join('\n'),
    projects: content.projects.map((project) => `${project.title} [${project.tech.join(', ')}]`).join('\n'),
    experience: content.experience.map((item) => `${item.period} // ${item.role}, ${item.org}`).join('\n'),
    'nmap portfolio.local': '[SIMULATED] 80/tcp open http\n[SIMULATED] 443/tcp open https\nNo live scan was performed.',
    'curl -I /': '[SIMULATED FROM DEPLOY CONFIG]\nCSP: default-src self; script-src self\nHSTS: max-age=63072000; includeSubDomains\nX-Content-Type-Options: nosniff',
    pipeline: 'lint → test → dependency audit → secret scan → code scan → container → image scan → header check → live check',
    contact: [content.identity.email, content.identity.linkedin, content.identity.github].filter(given).join('\n'),
    clovers: '7 clovers hidden across the page. Hint: explore every major section.',
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const command = input.value.trim();
    if (!command) return;
    print(`pj@portfolio:~$ ${command}`, 'prompt');
    input.value = '';

    if (command === 'clear') {
      output.replaceChildren();
      return;
    }
    if (command === 'clover unlock') {
      print('Hidden command accepted. Clover 7 is yours.', 'warning');
      onHiddenOrb();
      return;
    }
    const response = commands[command];
    print(response || `command not found: ${command}\nType "help" for available commands.`, command === 'nmap portfolio.local' ? 'warning' : '');
  });
}
