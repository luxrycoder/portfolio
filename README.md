# Jeremiah Oyebode (Luxry): portfolio

My projects as planets in a scroll-driven 3D solar system.

**Live:** https://luxry-portfolio.netlify.app

## What's in it

- **Solar system:** plain three.js. Scroll to visit each project, drag to look around, click a planet to fly to it.
- **Drawn-in details:** the headline and icons are outlined, then brushed in with colour.
- **Light and dark:** the new theme spreads out from the toggle button, using the View Transitions API.
- **Accessibility:** keyboard route to every project, buttons as an alternative to dragging, a pause control, and reduced-motion support. Lighthouse scored accessibility 100 on the home and a project page in a local production build.
- **No drag or WebGL needed:** every project also has its own page, and without WebGL the home page lists them.

## Built with

Next.js (App Router, Cache Components), React, TypeScript, Tailwind CSS 4, three.js. Hosted on Netlify.

## Run it

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Where things are

| Path | Contents |
|---|---|
| `src/content/site.ts` | All text and projects |
| `src/assets/work` | Project screenshots |
| `src/app/globals.css` | Colours for both themes |
| `src/components/orbit` | The 3D scene and its controls |

The 3D scene keeps its own copy of the theme colours in `src/components/orbit/scene.ts`.
