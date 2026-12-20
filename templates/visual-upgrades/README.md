# Visual upgrades kit

Four reusable visual upgrades, approved by the user on 2026-12-20 from sample renders. Each page is a plain
canvas film driven by `render(t)`, filmed by `run.cjs` the same way as `templates/tech-explainer/kit/`.
They demonstrate plumbing and motion language, not a finished episode: copy the pattern into the episode's
own kit or Remotion scene and drive it from the measured narration.

| Page | Upgrade | Built from | Size |
|---|---|---|---|
| `diagram.html` | **Animated system diagram**: path draws in, packets with tag chips travel with trails, a lost reply shatters, the ledger writes a row, a scan beam finds the duplicate and an "আগেই আছে!" stamp lands. Camera keyframes (`CAM`) follow the action and push into the ledger; the title fades while zoomed. | System Design Ep 7 | 1920×1080, 13 s |
| `captions-short.html` | **Kinetic Bangla captions** synced to word timings: the spoken word gets a lime box and a small pop, upcoming words wait at 40% opacity, keywords (`KEY`) turn yellow and larger, hard cut between groups. Stage animation is keyed to the same words ("দাঁড়াও!" punch with shake, three outcome cards, three identical phones). | Ep 7 Short 1 narration + `data/s1-words.json` | 1080×1920, 20 s |
| `story-camera.html` | **Camera motion and transitions for জীবনের অদ্ভুত গল্প**: background and cast cut-outs as separate parallax layers, push-ins, depth-of-field blur, over-the-shoulder foreground, one warm grade on every panel, whip-pan, light-leak wipe, zoom punch, speaker tag, lower third. | Ep 7 cast sheets + `data/story-ep07-captions.json` | 1080×1920, 11.3 s |
| `thumbnail.html` | **Thumbnail template**: one `thumbnail(cfg)` layout for every series (series tag + episode pill, 2-line auto-fitting headline with one highlighted word, hero on the right, sticker, avatar + wordmark). Presets: `?ep=story`, `?ep=sd`, `?ep=fc`. | All three series | 1920×1080 still |

## Assets (not in Git)

Copy this folder into a fresh episode folder in `${BVT_WORKSPACE}/media/`, then add `assets/`:

- `assets/Anek.ttf` (Anek Bangla variable, display font for headlines, captions and thumbnails), `assets/NotoSansBengali.ttf`, `assets/Inter.ttf` (all OFL, Google Fonts)
- `assets/byteversetoon-profile.jpg` (from `production/assets/brand/`)
- Storytelling cast sheets: `assets/backgrounds.png`, `rafi.png`, `sajid.png`, `tanvir.png` (4 panels of 543×724 each, as in the Ep 7 animation project)
- `assets/sfx/` with `click-soft`, `pop`, `whoosh`, `impact-bass-1`, `notification` (`.mp3`, same set as the System Design Ep 7 episode)

## Commands

```
node run.cjs diagram.html stills 2.2,5.1,9.4          # check frames in work/
node run.cjs diagram.html video work/diagram.mp4      # silent render, size and length from window.FILM
python mix.py work/diagram.mp4 final/diagram.mp4 13 data/diagram-sfx.json
python mix.py work/captions-short.mp4 final/captions-short.mp4 20 data/captions-short-sfx.json --bed assets/s1.mp3
python mix.py work/story-camera.mp4 final/story-camera.mp4 11.3 data/story-camera-sfx.json --bed work/story-bed.wav
node run.cjs "thumbnail.html?ep=sd" thumb final/thumbnail-sd.jpg
```

Env: `BVT_PLAYWRIGHT`, `BVT_CHROME_CHANNEL`, `BVT_CRF`, `BVT_PRESET`, `BVT_SECONDS` as in the tech kit. Export follows
`production/quality-profile.json` → `export` (CRF 16, `-tune animation`, aq-mode 3, GOP 15); the samples were 1080p, so
scale main films to 2560×1440 for finals as the kit does.

## Reuse notes

- **Camera:** keyframe table `[t, x, y, zoom]` with ease-in-out between keys; background layers move with a depth factor below 1 for parallax. Push in on the mechanism the narration names, pull back for context, at most 4 s per hold.
- **Captions:** group words at punctuation, gaps over 0.35 s, 4 words or about 15 characters. Highlight is a box behind the active word, never a cross-fade between groups.
- **Transitions:** whip-pan (both shots slide with horizontal blur, 0.28 s), light-leak wipe (screen-blended warm gradient, 0.45 s), zoom punch (blur + scale + white flash, 0.3 s). Always pair with a whoosh.
- **Story grade:** `saturate(1.08) sepia(0.14) contrast(1.06)` plus a 7% warm overlay on every background and cast panel so all locations match.
- **Thumbnails:** keep every number identical to the video (120W, ৳৫০০ ...). Check legibility at 168×94.
