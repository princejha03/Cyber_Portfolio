/**
 * Fails when a running copy of the site is missing a security header.
 * Usage: node scripts/check-headers.mjs <url> [--wait seconds]
 * public/_headers is the source of truth for the expected values.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const HEADERS_FILE = new URL('../public/_headers', import.meta.url);

export function parseHeadersFile(text) {
  return Object.fromEntries(text.split(/\r?\n/)
    .filter((line) => /^\s+[\w-]+:/.test(line))
    .map((line) => {
      const colon = line.indexOf(':');
      return [line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim()];
    }));
}

export function parseNginx(text) {
  return Object.fromEntries([...text.matchAll(/^\s*add_header\s+([\w-]+)\s+"([^"]*)"\s+always;/gm)]
    .map(([, name, value]) => [name.toLowerCase(), value]));
}

export const expectedHeaders = () => parseHeadersFile(readFileSync(HEADERS_FILE, 'utf8'));

/** Checks the page plus one of each kind of file, since servers can treat them differently. */
export async function checkSite(base, expected = expectedHeaders()) {
  const page = await fetch(new URL('/', base));
  const html = await page.text();
  const built = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(([, path]) => path);
  const paths = ['/', ...built, '/assets/resume.pdf', '/favicon.svg', '/.well-known/security.txt'];
  const problems = built.length ? [] : ['/: no built JS or CSS found in the page'];
  for (const path of new Set(paths)) {
    const response = await fetch(new URL(path, base));
    await response.arrayBuffer();
    if (response.status !== 200) problems.push(`${path}: status ${response.status}`);
    for (const [name, value] of Object.entries(expected)) {
      const actual = response.headers.get(name);
      if (actual === null) problems.push(`${path}: missing ${name}`);
      else if (actual !== value) problems.push(`${path}: ${name} is "${actual}"`);
    }
  }
  return { paths: [...new Set(paths)], problems };
}

async function main([url, flag, seconds]) {
  if (!url) throw new Error('Usage: node scripts/check-headers.mjs <url> [--wait seconds]');
  const deadline = Date.now() + (flag === '--wait' ? Number(seconds) * 1000 : 0);
  for (;;) {
    try {
      const { paths, problems } = await checkSite(url);
      if (!problems.length) {
        console.log(`All ${Object.keys(expectedHeaders()).length} security headers present on ${paths.length} files.`);
        return;
      }
      if (Date.now() >= deadline) throw new Error(`Header check failed:\n  ${problems.join('\n  ')}`);
    } catch (error) {
      if (Date.now() >= deadline) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
