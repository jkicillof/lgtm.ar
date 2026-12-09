# lgtm

The portfolio of Jonathan Kicillof, design engineer: **[lgtm.ar](https://lgtm.ar)**.

I designed it and built it by hand: no framework, no component library, no template. It's a small TypeScript app bundled with Vite.

## What's in it

- **A table of cards.** The intro scatters cards from the cases on a table, with real physics ([Matter.js](https://brm.io/matter-js/)). You can throw them around; on scroll they slide off the edges, each at its own pace. Clicking a card takes you to its case.
- **Cases as text and galleries.** Each case has its text on one side and a six-column gallery on the other. Pictures keep their own aspect ratio, so nothing gets cropped.
- **A zoom you can use with one hand.** Arrow keys, swipes and drags move between pictures. Swiping up or down closes it, and the picture follows your finger until you let go. The browser's Back button closes it too. Neighbouring pictures load ahead of time.
- **Link previews.** A Vite plugin ([`scripts/og.ts`](scripts/og.ts)) renders an Open Graph image and a page for every case at build time, so a shared link shows that case.
- **Accessibility.**
  - Text meets WCAG AA contrast (4.5:1).
  - Zoomable pictures are real buttons.
  - The zoom traps focus and returns it when it closes.
  - Keyboard focus is always visible.
  - Animation stops when the system asks for reduced motion.

## Stack

- TypeScript (strict)
- Vite
- Matter.js
- Plain CSS: container queries, `:has()`, blend modes and backdrop filters

It's deployed on Netlify.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check, then build into dist/
```

## Where things are

| File | What it does |
|---|---|
| [`src/content.ts`](src/content.ts) | The cases: their texts, tags, galleries and the cards on the table |
| [`src/site.ts`](src/site.ts) | Builds the page and wires everything together |
| [`src/table.ts`](src/table.ts) | The physics table |
| [`src/intro.ts`](src/intro.ts) | The intro and its changing meanings of "lgtm" |
| [`src/zoom.ts`](src/zoom.ts) | The zoom, with its gestures and keyboard controls |
| [`src/style.css`](src/style.css) | All the styles |

## AI

I build with AI as a pair: [Claude Code](https://claude.com/claude-code) wrote code alongside me, and the commits it helped with say so. The design, the decisions and the final review are mine.

## Licence

The code is MIT-licensed (see [LICENSE](LICENSE)).

The texts, illustrations and pictures are not covered by that licence: they're mine, all rights reserved. The exception is the project screens, which come from [Manas.Tech](https://manas.tech) under [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/).
