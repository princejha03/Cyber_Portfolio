# Architecture

## Stack

- Vite
- Vanilla JavaScript ES modules
- Plain CSS custom properties
- Static JSON copy
- nginx container, running as a non-root user

## Motion and privacy

The page pauses canvas animation when the tab is hidden and honors `prefers-reduced-motion`. Calm mode removes the heavy canvas and glow effects. Audio is off by default and uses synthesized Web Audio blips.

## Contrast

Computed WCAG ratios: primary text (`#f1eadb`) on the background (`#0e0c0f`) is 16.3:1, muted text (`#b5ab9c`) 8.6:1, gold labels (`#c9a45c`) 8.3:1, gilt heading accents (`#e5cb93`) 12.3:1 and button text on crimson (`#8f1d2d`) 7.4:1. On parchment (`#e6d8b8`), body ink is 12.1:1 and red labels are 6.8:1.

Gold is the one accent. Crimson is kept for main buttons and small marks, and green for the collectible clovers.

## Story

The prologue is an original six-arc tale stored in `content.json` under `tale`. Each arc has a story line (`tale`) and a factual line (`real`); keep `real` to verified facts. One SVG scene changes by `data-scene` when an arc in the list is opened.

## Hero scene

The winged shadow, the squire and the four skill knights are original inline SVG in `index.html`, styled in `scene.css`. Scanning the portrait makes the shadow's eyes flare, and filling the mana meter keeps them lit. With reduced motion the scene stands still; Calm mode also dims the shadow and hides the mist.

## Fonts

Grenze Gotisch and Alegreya Sans (both OFL-1.1) are bundled from `@fontsource` packages and served from this site.

## Build

```sh
npm ci
npm run dev
npm run build
npm run preview
```

## Known validation notes

- The production build and lint suite pass.
- `npm audit --audit-level=moderate` passes with no reported dependency vulnerabilities. HTML Validate is used instead of HTMLHint because HTMLHint's transitive glob dependency was not compatible with a patched glob release.
- Lighthouse scores and deployed-header checks were not claimed because this environment did not provide a production URL or a completed Lighthouse measurement.
