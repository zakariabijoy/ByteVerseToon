# Motion styles kit

One working page for each of the six motion styles agreed on 2026-12-22. Which style leads in which series, and the rules for Shorts, are in
[motion-styles.md](../../.agents/skills/byteversetoon-video/motion-styles.md). Each page is a canvas film driven by `render(t)`, like
`templates/visual-upgrades/`. They show the motion language on a few lines of the Fast Charging narration and are not finished scenes: copy the
pattern into the episode and drive it from that episode's measured narration.

| Page | What to reuse | Size |
|---|---|---|
| `1-kinetic-text.html` | `slam` (word entrance), `wipe`, `shake`, text that fills like a battery, text that cracks | 1080×1920, 8.4 s |
| `2-flow-diagram.html` | `CAM` keyframes, packets travelling on curves, power flow, talking devices | 1920×1080, 9.4 s |
| `3-hand-drawn.html` | `add` strokes with start and end times, wobbling line, pencil that follows the active stroke, `write` | 1920×1080, 9.4 s |
| `4-exploded-3d.html` | Three.js layers with closed and exploded positions (`Z`), labels pinned to 3D points (`LB`), hero push-in | 1920×1080, 9.4 s |
| `5-shape-morph.html` | SVG outlines (`D`) resampled and aligned so any shape morphs into any other, key list `K` | 1920×1080, 12.6 s |
| `6-camera-journey.html` | One continuous world with exponential zoom (`cam`), a scene living inside an object, parallax | 1920×1080, 12.6 s |

`lib.js` holds the shared colours, easings, captions (`cues`, `caption`), faces, phone and charger.

The kinetic text page is a style sample only. A finished Short also needs a full background, characters and a story.

## Assets (not in Git)

Copy this folder into a fresh episode folder in the media workspace, then add:

- `assets/Anek.ttf` (Anek Bangla variable), `assets/Inter.ttf`, `assets/NotoSansBengali.ttf` (all OFL, Google Fonts)
- `assets/byteversetoon-profile.jpg` (kinetic text page only)
- For the 3D page, Three.js: run `npm ci` in `templates/remotion-three` and set `BVT_NODE_MODULES` to its `node_modules` folder. The default lookup only finds it when this folder sits beside `remotion-three`.

## Commands

```
node run.cjs 2-flow-diagram.html stills 2.2,5.1,8        # check frames in work/
node run.cjs 2-flow-diagram.html video work/2.mp4        # silent render
python sound.py 2-flow-diagram --voice narration.mp3     # work/2-flow-diagram.wav, needs numpy
ffmpeg -i work/2.mp4 -i work/2-flow-diagram.wav -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest final/2.mp4
```

Needs Playwright, Chrome and FFmpeg. The other environment settings are listed at the top of `run.cjs`. On a machine without a GPU set `BVT_SOFTWARE_GL=1` for the 3D page.

`sound.py` makes its own effects and music pad, so nothing needs a licence. Its cue times and narration offsets belong to these samples: write new entries for each scene. Without `--voice` it makes effects and music only.

The pages draw at 1080p. Scale main videos to 2560×1440 for the final render, as `production/quality-profile.json` → `export` requires.
