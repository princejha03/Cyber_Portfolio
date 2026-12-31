# Security

This is a static Vite portfolio. The contact path is `mailto:` plus a copy-email control; no form backend or secrets are used.

## Controls

- External scripts and runtime CDNs are not used.
- CSP is defined for nginx and hosted static headers.
- HSTS is set without `preload` by default; enable preload only after all subdomains support HTTPS.
- Content is generated from validated static JSON.
- Terminal commands are read-only and never execute, evaluate, fetch, or interpolate HTML.
- The chat guide is scripted: it matches questions against `content.json` in the browser, sends nothing over the network and writes text with `textContent`.
- The game uses only `localStorage`; storage failure is handled as an optional feature.

## Pipeline

`.github/workflows/ci.yml` runs lint, tests, a dependency audit, secret scanning, CodeQL, a container build, an image scan and a header check. Actions and base images are pinned to exact versions.

## Hosting

Import the repository into Vercel and keep the detected settings: `vercel.json` sets the build and the security headers. Vercel publishes every push to `main` by itself, without waiting for the pipeline. During its builds the site picks up its own address for the canonical link, link previews and sitemap. On another host, set `SITE_URL` when building.

Once the site is live, add a GitHub repository variable named `LIVE_URL` with its full address. The pipeline then checks the public site's headers after each push to `main`.

GitHub Pages is not a supported host because it cannot send the response headers this site requires.

`public/_headers` is the source of truth for headers. `npm test` fails if `vercel.json` or `deploy/nginx.conf` differs from it. To check any running copy:

```sh
node scripts/check-headers.mjs https://YOUR-DOMAIN
```

Do not report an external security grade unless a scan has been run and the result is confirmed.
