# PROJECT KABUTO

Scroll-driven 3D presentation for an AP Physics C: Mechanics engineering exhibit — a samurai-inspired ornamental helmet (classroom prototype, **not** certified protective equipment).

## Quick start

```bash
cd project-kabuto
npm install
npm run dev
```

Open the URL Vite prints (this machine used `http://localhost:5174/`).

```bash
npm run build && npm run preview   # stable offline-ready build
npm test                           # physics unit tests
npm run validate:assets            # checks the six STLs
```

## How it works

One fixed 3D stage sits behind eleven full-screen slides. Scrolling (or arrow keys) snaps between slides; the camera, helmet state, and scene props animate with the scroll position.

| Slide | 3D on stage |
| --- | --- |
| 01 Reveal | Full kabuto with three cardboard neck plates at the rear |
| 02 Heritage | Helmet with numbered ornament pins |
| 03 CAD | A laptop opens and boots a CAD workspace showing each original part |
| 04 Build | Step-by-step build: steel bowl → CAD → prints → red wrap → cardboard stripes → ornaments → three rear cardboard neck plates |
| 05 Proof | Gallery of the OpenSCAD render, print files, print-request email, materials order, and bowl photos |
| 06 Impulse | Drop tower: hard pad vs. foam pad, live force–time traces (foam follows the slider) |
| 07 Energy | A long steel pole strikes the shell. The work readout follows the sliders. Illustrative, not a test. |
| 08 Load path | Design intent: arrows fan across the steel shell. Costume layers get no credit. Untested. |
| 09 Limits | Ornaments lift off the shell; an open caliper sits beside it, labeled not measured |
| 10 Appendix | Tabbed reference for questions |

The rear neck guard is three cardboard plates (observed).

## Edit content later

| What | Path |
| --- | --- |
| Slide titles, layouts, camera poses | `src/config/scenes.ts` |
| Rubric items, ornaments, notes, limitation / improvement | `src/config/content.ts` |
| Measurements / physical status | `src/config/projectFacts.ts` |
| STL mounts, figures, captions | `src/config/assetManifest.ts` |
| Evidence milestones | `src/data/evidence.json` |
| Demonstration results | `src/data/experiment.json` |
| Laptop CAD screen | `src/three/cadScreen.ts` |
| Helmet geometry | `src/three/Helmet.tsx` |
| Images / STLs | `public/assets/` |

`null` in experiment data means **not measured** — the demo slide stays pending (never invent zeros).

## Offline

Fonts (Fraunces, Manrope, IBM Plex Mono, Shippori Mincho) are bundled via Fontsource; no CDN is used at presentation time.

## Safety

Classroom prototype only. No human head testing. Do not imply the household bowl, wrap, adhesive, foam, or PLA ornaments are proven protective.
