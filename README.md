# Still

**A moment of calm. Anytime.**

Still is a free, private, offline-first guided breathing and relaxation web app built with React, TypeScript, Vite, and Tailwind CSS. It adapts the MIT-licensed [Fathom](https://github.com/JayJay-101/fathom) drift-free, hardware-clocked breathing engine and local IndexedDB storage with Still's nature-inspired Forest Green & Warm Ivory design system and screen structure.

> **Status Note:** *Still* and *A moment of calm. Anytime.* are the working brand identity. Trademark, domain, and app-store name availability should be verified before public launch. Still is a wellbeing companion, not medical treatment.

## Screens & Features

- **Home:** Time-aware greeting, prominent **Breathe with me (2 min reset)** quick start, optional mood check-in with transparent recommendations, and featured practices.
- **Techniques:** Browse all 10 initial breathing techniques (*Box Breathing, Extended Exhale, 4–7–8 Breathing, Equal Breathing, Cyclic Sighing, Diaphragmatic Breathing, Pursed-Lip Breathing, Alternate Nostril, Walking Breathing, Resonance-Style Breathing*) with category filters, favourites, and a detail view with instructions, duration presets, and safety notes.
- **Experiences:** 5 themed guided sessions (*Morning Reset, Before a Meeting, After a Stressful Day, Five-Minute Screen Break, Prepare for Sleep*).
- **Guided Session:** Fullscreen serene Forest Green canvas with an animated concentric breathing orb synced to the hardware-clocked engine, phase countdown, cycle counter, progress bar, chime/ambient/dim-mode/fullscreen toggles, and reduced-motion support.
- **Progress:** On-device IndexedDB session history totals, streak, saved favourites, achievements (`/achievements`), and JSON export/import/reset controls.

## Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

## Scripts

```bash
npm run dev        # Start local development server
npm run build      # Type-check and build production bundle to dist/
npm run preview    # Preview the production build locally
npm run test       # Run Vitest unit tests
npm run typecheck  # Run TypeScript checks without emitting
```

## Colour Palette

| Name | Hex |
| --- | --- |
| Forest | `#10271D` |
| Pine | `#244333` |
| Sage | `#829B82` |
| Mist | `#DCE8D9` |
| Ivory | `#F5F2E9` |

## License & Attribution

Licensed under the MIT License (`LICENSE`). Built on top of the MIT-licensed Fathom breathing engine (`PranaEngine`), storage layer, and test suite by Jayant.
