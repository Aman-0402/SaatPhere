# Pictures

No photographs are used. Every file in `public/photos/` is rendered from the site's own 3D scenes (`src/scenes.ts`) by `src/stills.ts`.

To retake them: run `npm run dev`, open the site, run `(await import("/src/stills.ts")).shoot()` in the console and save each data URL as `public/photos/<name>.webp`.
