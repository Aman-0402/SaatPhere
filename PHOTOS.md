# Pictures

No photographs are used. Every file in `public/photos/` is rendered from the site's own 3D scenes (`src/scenes.ts`) by `src/stills.ts`.

To retake them: run `npm run dev`, open the site, run `(await import("/src/stills.ts")).shoot()` in the console and save each data URL as `public/photos/<name>.webp`.

## Stand-in photographs

The pictures of decor are still rendered from the 3D scenes. The `real-*` files in `public/photos/` are stand-in photographs, all CC0 or public domain, from Wikimedia Commons (resized, saved as webp). They show how a wedding feels and are replaced by the planner's own events.

| File | Commons page |
|---|---|
| `real-stage` | https://commons.wikimedia.org/wiki/File:Flowers_for_a_Wedding.jpg |
| `real-mehendi` | https://commons.wikimedia.org/wiki/File:Front_and_back_hand_mehendi_design.jpg |
| `real-haldi` | https://commons.wikimedia.org/wiki/File:Tagetes4.jpg |
| `real-garba` | https://commons.wikimedia.org/wiki/File:GARBA_DANCE_GUJARAT.jpg |
| `real-garba2` | https://commons.wikimedia.org/wiki/File:Garba_playing.jpg |
| `real-feast` | https://commons.wikimedia.org/wiki/File:People_in_Garhwal_Uttarakhand_eating_during_a_wedding.jpg |
| `real-rangoli` | https://commons.wikimedia.org/wiki/File:Colourful_Rangoli_design.jpg |
| `real-couple` | https://commons.wikimedia.org/wiki/File:Bride-323334_640.jpg |
