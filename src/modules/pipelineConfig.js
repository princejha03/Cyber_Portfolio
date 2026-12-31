/** Each stage points at a named step or job in .github/workflows/ci.yml. */
export const stages = [
  { name: 'Lint', tool: 'ESLint, Stylelint, HTML Validate', step: 'Lint', about: 'Catches mistakes in the JavaScript, CSS and HTML before anything else runs.' },
  { name: 'Test', tool: 'Node test runner', step: 'Test', about: 'Checks the chat answers, the page links, this pipeline and that both server configs send the same headers.' },
  { name: 'Dependency audit', tool: 'npm audit', step: 'Dependency audit', about: 'Stops the build when a dependency has a known high or critical vulnerability.' },
  { name: 'Secret scan', tool: 'Gitleaks', step: 'Secret scan', about: 'Searches the full commit history for passwords, tokens and keys.' },
  { name: 'Code scan', tool: 'CodeQL', job: 'code-scan', about: 'Static analysis of this site\'s own JavaScript. Its results still need triage, like any scanner.' },
  { name: 'Container', tool: 'Docker', step: 'Container build', about: 'Builds the site, then copies only the finished files into a web server image that doesn\'t run as root.' },
  { name: 'Image scan', tool: 'Trivy', step: 'Image scan', about: 'Fails on high or critical vulnerabilities in the finished image that have a fix available.' },
  { name: 'Header check', tool: 'Own script', step: 'Header check', about: 'Starts the container and confirms every security header on the page, scripts, styles, resume and other files.' },
  { name: 'Live check', tool: 'Vercel, own script', step: 'Live check', about: 'Vercel publishes the main branch. This check then visits the public site and confirms it sends every security header.' },
];

/** Cut one step or job out of the workflow text, exactly as written. */
export function snippet(workflow, { step, job }) {
  const lines = workflow.split(/\r?\n/);
  const first = step ? `      - name: ${step}` : `  ${job}:`;
  const start = lines.indexOf(first);
  if (start < 0) return '';
  const indent = first.search(/\S/);
  let end = start + 1;
  while (end < lines.length && (lines[end].trim() === '' || lines[end].search(/\S/) > indent)) end += 1;
  return lines.slice(start, end).map((line) => line.slice(indent)).join('\n').trimEnd();
}
