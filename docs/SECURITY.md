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

`.github/workflows/ci.yml` runs lint, tests, a dependency audit, secret scanning, CodeQL, a container build, an image scan and a header check. Actions and base images are pinned to exact versions. Deploy is skipped until these are set in the GitHub repository:

- Variables: `CLOUDFLARE_PAGES_PROJECT`, `CLOUDFLARE_ACCOUNT_ID`, `SITE_URL`
- Secret: `CLOUDFLARE_API_TOKEN`, limited to Cloudflare Pages edits

GitHub Pages is not a supported deploy target because it cannot apply the response headers this site requires. Avoid adding a second Pages workflow that publishes around the Cloudflare pipeline.

`public/_headers` is the source of truth for headers. `npm test` fails if `deploy/nginx.conf` differs from it. To check any running copy:

```sh
node scripts/check-headers.mjs https://YOUR-DOMAIN
```

After the first successful run, set `pipeline.runs` in `content.json` to the public Actions URL. Set `pipeline.live` to `true` once the site is deployed.

Do not report an external security grade unless a scan has been run and the result is confirmed.
