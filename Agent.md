# Agent.md: SaatPhere

Sample wedding planner website, one of the portfolio demos. React 19, TypeScript, Vite 8, Tailwind 4, three.js, Lenis.

## Rules

- **Commit and push to `origin/main` after every change**, without waiting to be asked.
- **No co-author.** No `Co-Authored-By` line or any other co-author or tool attribution in commits.
- Add an entry to "Progress" below with every change, and keep "Still to do" current.
- Keep `noindex`. No real business's name, prices or photos, no invented reviews or ratings. No online payment.
- This repository is public: no lead data, no secrets.
- Respect `prefers-reduced-motion`. Keep the page free of sideways scroll from 320px to 2560px.
- Content width is at most 1550px (`wrap` in `src/index.css`).
- The footer ends with the domain line: "On a real site you buy your own domain, in your own name and with your own ID, for the years you choose. The domain, its renewals and any legal matter about it are yours, not ours." (same meaning as `DOMAIN_NOTE` in the freelancer repo's `src/content/packages.ts`; owner's words, 2026-12-31). Keep it in the footer of every page and in any new demo built from this one.

## Commands

`npm run dev` (:5191) · `npm test` · `npm run check` · `npm run build`

## Map

| File | What |
|---|---|
| `src/site.ts` | Name, phone, functions, prices, colour themes, checklist |
| `src/App.tsx` | Header, the five pages, footer, phone bottom bar |
| `src/Home.tsx` | Home below the hero: stacking week cards, quick budget, ringing-phone "who calls" section |
| `src/Looks.tsx` | Gallery: colour compare slider, filters, large viewer, shortlist sent on WhatsApp |
| `src/About.tsx` | About: seven-step ring, wedding-day run sheet, written promises |
| `src/Contact.tsx` | Contact: message builder with preview, visit request, open-now status (tested in `logic.js`) |
| `src/Stage.tsx`, `src/view3d.ts` | Home stage: choose function and colours, drag to turn |
| `src/scenery.ts` | Stars, lanterns, fairy lights and diyas round the hero stage |
| `src/scenes.ts`, `src/kit.ts` | The five 3D scenes and their building blocks |
| `src/Planner.tsx`, `src/logic.js` | Four steps, sticky summary, extras, budget meter, copy, print sheet, days and checklist; message tested |
| `src/Loader.tsx`, `src/open.css` | The 4.8 s opening, plain CSS, drawn lamps and one photo (no WebGL, shows at once): a marigold garland is hung round an arch, curtains part on a couple, five diyas light for the five functions, then the name. Once per visit (sessionStorage `saatphere-intro`), `?intro` replays it, skipped for reduced motion. Skip button |
| `src/real.tsx`, `src/real.css` | `Facts` strip under the Home hero and `Moments`, a photo bento of stand-in photos (`public/photos/real-*.webp`, credits in `PHOTOS.md`) on Home (5 tiles) and Gallery (8). Each tile links to the planner |
| `src/stills.ts` | Dev only: renders the pictures (see `PHOTOS.md`) |

Phones get rendered pictures and load three.js only on "Open in 3D". The opening is the same CSS on every screen.

## Progress

- 2026-12-22: redesign and new opening. The 3D garland intro (`loader3d.ts`) is replaced by an instant CSS opening (`Loader.tsx`, `open.css`): garland, curtains parting on a couple, five lamps lit. Home has a facts strip under the hero and a photo bento (`real.tsx`); Gallery ends with all eight photos. Eight public-domain stand-in photos (`real-*`, credits in `PHOTOS.md`). Base font size is 106.25%. Checked: tsc, 8 tests, build, axe 0 on all 5 pages at 1280 and 390, no sideways scroll 320 to 2560. Not tested: real iPhone, Mac or Android devices.
- 2026-12-22: `recover.ts` (a build plugin) adds `recover.js` to every page: if a script or stylesheet of the site 404s after a deploy (old cached HTML), the page reloads once by itself instead of staying blank.
- 2026-12-22: Retina and other high-density screens: the 3D canvases were drawn too big (zoomed and pushed to the bottom right, loading screen included). They now fit their boxes.
- 2026-12-21: Phone header. The row of page links that slid off the screen is gone. Below 768px one menu button opens a panel with every page, the opening hours, Call and WhatsApp (`src/PhoneMenu.tsx`, `src/menu.css`; page names, icons and hints are listed in `PhoneMenu.tsx`).
- 2026-12-20: faster first load on phones: the week, budget and calls sections use `content-visibility: auto`. For a full-page screenshot, force `.below > section { content-visibility: visible }` first or they come out blank.
- 2026-12-20: home "Who makes all the calls?" rebuilt: ringing phone with each vendor's question beside twelve vendor tiles; switching to SaatPhere leaves one coordinator message.
- Contact rebuilt: message with WhatsApp preview, visit day and time, open-now status.
- Larger hero text on Home.
- About rebuilt: the seven phere as seven planning steps on a ring, a run sheet to drag through, four written promises.
- Gallery rebuilt: compare two colours by dragging, filters, mosaic, full-screen viewer, shortlist on WhatsApp.
- Plan page rebuilt: numbered steps with picture tiles, sticky summary, extras, budget meter, copy and print, tickable checklist.
- Home below the hero: stacking cards for the five days, a quick budget that opens in the planner, a "12 calls or 1" diagram.
- Hero: full-screen 3D night scene, a tour through the five days (pause button; off with reduced motion), camera fly-in, timeline dock.
- First version: five functions in 3D, four colour themes, planner, garland intro, five pages.

## Still to do

- A real planner's name, phone, address, prices and photos of their own events before use.

## Copyright header

Every source file starts with the copyright notice from LICENSE (`/*! ... */` in ts, tsx, js, mjs and css; an HTML comment in html). Put the same notice at the top of every new file and never remove it. Keep `LICENSE`, the README section and the package.json author and license fields.
