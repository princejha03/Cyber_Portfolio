# Prince Jha, Application Security Engineer

[![The nine trials](https://github.com/princejha03/Cyber_Portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/princejha03/Cyber_Portfolio/actions/workflows/ci.yml)

My personal portfolio, told as an original magic-knight tale. Under the theme it's a static site with a strict security policy and a pipeline you can inspect.

![The top of the portfolio, with Prince Jha's name, role and photo inside a gold magic circle, with a winged shadow behind them](docs/preview.png)

## What's inside

- **Real or false positive?** A short game: five scanner findings, and you decide which are real. Each answer explains the reasoning.
- **How I triage a finding.** Five steps, from scanner signal to verified fix.
- **The nine trials.** This repo's own pipeline, shown on the page with the workflow code behind each stage.
- **Page the squire.** A small chat guide with scripted answers. It isn't an AI, and questions never leave the browser.
- **Seven hidden clovers**, for anyone who likes to explore.

## Contributing

Bug reports and code contributions are welcome.

## Security

| Area | What's in place |
|---|---|
| Browser policy | Content Security Policy with no inline scripts or styles, and no third-party scripts |
| Headers | HSTS, `nosniff`, referrer, permissions and cross-origin policies, tested on every push |
| Code | Linting, tests and CodeQL |
| Secrets | Gitleaks scans the full commit history |
| Dependencies | `npm audit` and Dependabot |
| Container | Runs as a non-root user. Trivy blocks high and critical vulnerabilities that have a fix |
| Supply chain | Actions pinned to full commits, and container images pinned by digest |

More detail is in [docs/SECURITY.md](docs/SECURITY.md). To report a problem, use the contact in [security.txt](public/.well-known/security.txt).

## License

The source code is available under the [MIT License](LICENSE). My name, photo, resume, story, written copy and artwork are not: they're all rights reserved, as set out in [LICENSE-CONTENT.md](LICENSE-CONTENT.md).

## Run it

You need Node.js 24, the version the pipeline uses.

```sh
npm ci
npm run dev
```

`npm run check` runs the linters, tests and production build.

To run the container instead:

```sh
docker build -t portfolio -f deploy/Dockerfile .
docker run --rm -p 8080:8080 portfolio
```

Then open <http://localhost:8080>.

## Put it online

Import this repository into Vercel and keep the detected settings. [`vercel.json`](vercel.json) covers the build and the security headers. Details are in [docs/SECURITY.md](docs/SECURITY.md#hosting).

## How it's built

Vite, plain JavaScript modules and plain CSS, with no framework. All the copy lives in [`src/data/content.json`](src/data/content.json). Design notes are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

Animations are turned off for visitors who ask their device for reduced motion, and a Calm button removes the heavier effects.

## Credits

The story, characters and artwork are original. The style is a fan tribute to magic-knight stories, and the site isn't affiliated with or endorsed by any series or its rights holders. The fonts, Grenze Gotisch and Alegreya Sans, are licensed under OFL-1.1.
