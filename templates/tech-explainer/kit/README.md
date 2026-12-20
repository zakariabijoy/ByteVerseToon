# Tech explainer kit

The deterministic canvas kit behind System Design Ep 7 and Fast Charging, upgraded on 2026-12-20. It draws every frame in a headless browser and pipes them to FFmpeg.

## Start an episode

1. Copy this folder into a fresh episode folder in the media workspace (for example `${BVT_WORKSPACE}/media/<date>-<topic>/`).
2. Add `assets/fonts/NotoSansBengali.ttf`, `assets/byteversetoon-profile.jpg`, `assets/sfx/`, and the narration.
3. Add `kit.js` (the episode's props), `film-main.js` (`buildMain`) and `film-shorts.js` (`buildShort`). The last two episode folders are the best examples.
4. Put measured word timings in `work/<film>.json` and the mixed audio in `work/<film>-mix.wav`.

## Commands

```
node run.cjs main audit 0.5            # text out of frame, overlapping, under 36/34 px, or in the Shorts UI zones
node run.cjs s1 stills 2,12 --safe     # PNG stills with the Shorts UI zones shaded
node run.cjs main sheet 9              # contact sheet frames every 9 s
BVT_SECONDS=6 node run.cjs main video work/test.mp4   # quick encode check of the first 6 s
node run.cjs main video final/main.mp4 # full export
```

Environment: `BVT_PLAYWRIGHT` (path to the playwright package if `require('playwright')` does not resolve), `BVT_SCALE` (render scale; `1` gives fast 1080p drafts), `BVT_CRF`, `BVT_PRESET`, `BVT_QS` (extra page query such as `&stage=1.2&dy=80` to try a zoom).

## What changed from the episode copies

- **2560×1440 main renders.** Films are still authored in 1920×1080 units; `cfg.scale` (default 4/3 for landscape) renders them at 1440p so YouTube uses its better codec. Shadows scale with it.
- **Sharper export.** JPEG frames at quality 0.98 (was 0.93), x264 `slow`, CRF 16, `-tune animation`, `aq-mode=3`, GOP 15, AAC 320k. The 6-second test of Ep 7 went from 2.6 Mbps at 1080p to 7.1 Mbps at 1440p.
- **Shorts safe zones.** `SHORTS` holds the layout numbers from the style guide. `--safe` shades the areas the Shorts/Reels UI covers and outlines the stage band.
- **Stronger audit.** Also flags text smaller than 36 px (main) or 34 px (Shorts) and text inside the Shorts UI zones.
- **Stage zoom.** `cfg.stage` and `cfg.stageDy` zoom and move whole scenes. Good for single-subject scenes; lay out two-subject scenes larger instead, because zoom clips the sides.
- **Portable.** No hard-coded Playwright path; the local server refuses paths outside the episode folder.

Layout, caption and colour rules: `.agents/skills/byteversetoon-video/style-guide.md`.
