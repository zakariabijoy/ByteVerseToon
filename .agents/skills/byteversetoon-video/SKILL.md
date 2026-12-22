---
name: byteversetoon-video
description: Create, revise and review ByteVerseToon tech explainer videos, Reels, Shorts, thumbnails, titles and recurring storytelling series. Reuse the approved navy explainer style for new technology topics with HyperFrames or Remotion. Publish only when requested; plan and ask before cleanup.
---

# ByteVerseToon Video

One current guide. Read it top to bottom before production, then the one series section of
[style-guide.md](style-guide.md) you are working on. The user's current brief overrides
everything here. [history.md](history.md) keeps the earlier dated layers for provenance only;
where it disagrees with this file or the style guide, this file wins.

## Channel

- **ByteVerseToon**, @ByteVerseToon, https://www.youtube.com/@ByteVerseToon. Never carry another channel's name or ending over from a reference.
- Three live series, each with its own look (see [style-guide.md](style-guide.md)):
  1. **System Design** (Bangla, navy explainer, e.g. Ep 7 idempotency)
  2. **Tech Explainer** (Bangla, navy explainer, e.g. Fast Charging)
  3. **জীবনের অদ্ভুত গল্প** (Bangla storytelling, painterly 2D cast; see [storytelling-series.md](storytelling-series.md))
- Brand tokens: `production/brand-theme.json`. Navy `#050b20`, blue `#1269e8`, cyan `#27dcef`, lime `#a6f51c`, cool white `#f4fbff`. Avatar: `production/assets/brand/byteversetoon-profile.jpg` (use it, never redraw it).
- Font: Noto Sans Bengali (variable weight) for all Bangla and Latin on-screen text, unless the series guide names another.

## Paths and setup

Resolve `${BVT_WORKSPACE}` from the `BVT_WORKSPACE` variable or `config/local.json`, never as a literal path. This checkout owns guides, templates and preferences; the media workspace owns assets, recordings, renders and publication records. Historical absolute paths in references are provenance, not files to recreate or delete. Pull with `scripts/Sync-Workflow.ps1` before work.

## Voice

Use the narration the user chooses for the episode:
- **Storytelling:** the user supplies the recording. Never regenerate, cut or speed it without permission.
- **Tech and System Design (current practice, Dec 2026):** Bangla narration made with ElevenLabs v3 and credited as "ভয়েসওভার: ElevenLabs (AI ভয়েস)" in the description. Only generate paid voice when the user asks for it on that episode.
- Free fallbacks that stay available: Kokoro `af_heart` (English, speed 0.98) and Microsoft `bn-BD-NabanitaNeural` (Bangla). See [voice-setup.md](voice-setup.md).
Derive all scene timing from the measured narration; never stretch speech or pad scenes to hit a length.

## Visual rules every video follows

Details and numbers are in [style-guide.md](style-guide.md). The short version:

1. **Fill the frame.** The subject takes 50 to 60% of the frame height. In Shorts the stage is the band from 25% to 68% of the height, not the top third.
2. **Respect the Shorts/Reels UI.** No captions, labels or faces in the bottom 25%, the top 8%, or the right 14% between 45% and 75% height.
3. **Readable on a phone.** No text under 36 px at 1080p (34 px in 1080×1920 Shorts). Thumbnails readable at 168×94.
4. **Something meaningful changes every 2 to 4 seconds**: a cut, a push-in, a state change, a new label. Idle bobbing does not count.
5. **Vary framing.** Wide, close-up, split screen and follow shots; no more than three consecutive shots with the same layout.
6. **Captions:** short phrases (1 or 2 lines, at most 4 to 6 words a line), break by phrase not mid-thought, hard cut between captions (no cross-fade), dark outline or panel, one highlighted keyword.
7. **One brand system** across a series' main video, Shorts and thumbnails.
8. **Export sharp:** main videos at 2560×1440, Shorts at 1080×1920, 30 fps, x264 CRF 16 `-tune animation` `aq-mode=3`, AAC 320k. See `production/quality-profile.json` → `export`.

## Motion styles (updated 2026-12-23)

Nine styles: 1 kinetic text, 2 animated flow diagram, 3 hand-drawn line art, 4 3D exploded view, 5 shape morphing, 6 camera journey, 7 X-ray scan, 8 layered depth, 9 isometric city. Every long video uses all nine, with one leading per series: Tech Explainer an equal mix, System Design 2, Premium 4, জীবনের অদ্ভুত গল্প 6 (all in its painted look), Shorts 1. Each Short uses three or four styles, counting the lead. Shorts also need characters, a story and full backgrounds. Every series gets the classy finish: one hero per scene, calm full backgrounds, glass labels, few large words, no neon or glitch. Read [motion-styles.md](motion-styles.md) before writing the storyboard.

## Production steps

1. **Facts.** Verify technical claims with current primary sources and record claim → source. Mark analogies, invented UIs and example numbers as illustrative in the description.
2. **Script and storyboard.** Hook in the first 3 seconds, a relatable example, one causal step at a time, a payoff, a brief subscribe ask. Record per shot: purpose, narration, claim/source, framing, action, mechanism shown, sound cue, transition, motion style, measured timing (`production/quality-profile.json` → `shotFields`).
3. **Build** in a fresh episode folder; never overwrite finished videos.
   - Tech / System Design: copy `templates/tech-explainer/kit/` (canvas kit + runner), then add the episode `kit.js` and `film-*.js`. See its README.
   - Remotion / Three.js scenes: `templates/remotion-three` and the `bvt-remotion-animation` / `bvt-three-visualization` skills.
   - Storytelling: the series Remotion project; see [storytelling-series.md](storytelling-series.md).
   - Visual upgrades (approved 2026-12-20): `templates/visual-upgrades/` shows the animated system diagram with camera keyframes, word-synced kinetic Bangla captions, parallax camera moves with whip-pan / light-leak / zoom-punch transitions for storytelling, SFX mixing, and the shared thumbnail template. Reuse its patterns in every new episode; see its README.
   - Motion styles (updated 2026-12-23): `templates/motion-styles/` has working pages for all nine styles, combined samples per series, a runner and a sound script. Copy the pages the storyboard calls for; see its README.
4. **Self-check before showing the user:** `node run.cjs <film> audit 0.5` (text out of frame, overlaps, small text, Shorts UI zone), `stills ... --safe` for Shorts, and a phone-size contact sheet.
5. **Preview approval (user requirement).** Show an animated preview with the real narration and captions. Wait for explicit approval of the current version before the final render. For a batch, every episode needs approval. The user can waive this for a job.
6. **Final render and checks.** Run `templates/python/probe_video.py` (full decode) and `templates/python/visual_qa.py` (export settings, Shorts UI zone, dead stage, contact sheet). Fix warnings or tell the user why they stay.
7. **Review record.** Record separately as passed / needs_revision / pending: factual accuracy, story and pacing, visual explanation, character interaction, composition, thumbnail readability, full listening review, technical playback. Technical checks never mark creative or listening review as passed.
8. **Deliver** the MP4, thumbnail/cover, optional SRT and upload text, with known limits.

## Thumbnails and titles

Read [thumbnails-and-titles.md](thumbnails-and-titles.md). One subject with a face or emotion (the robot mascot, a character, a device with a face), 2 to 4 very large words, strong contrast, the series accent colour. Numbers on the thumbnail must match the video. Check at 168×94 before delivering.

## Publishing (only when asked)

Creating a video does not authorize publishing. An explicit "publish" covers the current reviewed version to the named destinations; do not ask again just to reconfirm. Use the signed-in Microsoft Edge route in [social-publishing-edge.md](social-publishing-edge.md). Verify the destination channel, set title, description, thumbnail and accurate audience / AI-use disclosures, wait for authoritative success, and save URL, ID, date, version and settings to the publication history. Never claim success because Publish was clicked. Do not change schedules or unrelated channel settings.

## Cleanup (always ask)

Publication, a URL or "clean up" only starts a plan. Prepare a read-only plan: exact folders and files, counts, estimated savings, what is kept, and which local links will stop working. Delete only after explicit approval of that plan; ask again if it grows. Always keep authored sources, scripts, storyboards, captions, sources, upload text, verification, publication records, shared brand/voice assets, supplied originals, unreviewed videos and backups. Record removed files and bytes freed.

## Other modes still available

Use when the brief asks for them: [glassmorphism.md](glassmorphism.md), [3d-motion-graphics.md](3d-motion-graphics.md), [phone-interface-production.md](phone-interface-production.md), [cartoon-production.md](cartoon-production.md), [3d-production.md](3d-production.md) (explicit request only), [motion-frameworks.md](motion-frameworks.md), [causal-explainer-reference.md](causal-explainer-reference.md), [earlier-tech-references.md](earlier-tech-references.md), [approved-navy-explainer.md](approved-navy-explainer.md) (battery revision 03 baseline).
