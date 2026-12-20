---
name: bvt-captions
description: Create, align and validate English or Bangla captions for ByteVerseToon editions.
---

# Captions

Align readable phrases to the selected recording using scene-relative half-open frame intervals. The [CLI](../../../studio/README.md) exports SRT using accumulated scene offsets. Use sidecar by default or burned phrases on request. Treat draft cues as approximate.

## Burned-in caption spec

Numbers come from [style-guide.md](../byteversetoon-video/style-guide.md); keep them in sync.

- **Lines:** 1 or 2, at most 4 to 6 words a line. Break by phrase; never leave a single orphan word on line two.
- **Size:** 60 to 76 px in 1080×1920 Shorts (dramatic phrases up to 96 px), 48 px or more in a 1080p main video. Never under 34 px.
- **Position, Shorts:** caption centre between 58% and 71% of the height (about 1120 to 1365 px). Nothing below 1440 px (the Shorts/Reels title and channel name cover it) and nothing in the right 150 px between 860 and 1440 px (the action buttons).
- **Position, 16:9:** centre about 90% of the height (978 px at 1080p) inside a panel.
- **Switching:** hard cut from one caption to the next. No cross-fade; overlapping half-transparent lines look like a glitch.
- **Legibility:** a panel, or a strong dark outline / shadow, so captions read over faces and bright backgrounds. One highlighted keyword per caption in the series accent.

## Checks

Check opening and final cues, seams, reading pace and mobile safe areas. Verify Bengali shaping, line breaks and technical-name spelling in the actual output. Run `templates/python/visual_qa.py` on the export: a warning that the bottom UI zone keeps changing almost always means captions sit too low. Record whether alignment is phrase-level or word-level. Cue validation and full listening are separate review stages.
