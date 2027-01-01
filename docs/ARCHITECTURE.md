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

Computed WCAG ratios: primary text (`#f0e6d0`) on the background (`#0d0b0e`) is 15.8:1, muted text (`#b9ae9d`) 9.0:1, gold labels (`#d9ae55`) 9.5:1 and ember headings (`#f0475a`) 5.4:1. On parchment, body ink is 9.8:1 and red labels are 5.5:1 against the darkest page tone.

## Story

The prologue is an original six-arc tale stored in `content.json` under `tale`. Each arc has a story line (`tale`) and a factual line (`real`); keep `real` to verified facts. One SVG scene changes by `data-scene` as the arcs scroll past.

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
