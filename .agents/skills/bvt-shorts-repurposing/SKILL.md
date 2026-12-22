---
name: bvt-shorts-repurposing
description: Turn authorized ByteVerseToon material into a standalone, independently composed portrait cut.
---

# Shorts Repurposing

Select a moment with an immediate hook, enough context to stand alone and its own payoff. Record source revision, in/out points and assets retained. If it depends on earlier material, write a short bridge or choose another moment.

Author a 1080×1920 edition in the [Studio template](../../../studio/README.md) or the tech kit (`templates/tech-explainer/kit`). Reposition meaningful action and labels and rebuild the caption timing.

## Layout (see [style-guide.md](../byteversetoon-video/style-guide.md))

- Title 150 to 470 px, **stage 470 to 1300 px**, caption centre about 1365 px, nothing important below 1440 px or under the right-side buttons.
- The subject fills the stage: hero object 600 to 800 px. Stack devices vertically (phone above server) rather than shrinking a 16:9 side-by-side layout into the top third.
- Use the same palette as the series' main video so viewers recognise it.
- Something meaningful changes every 2 to 4 seconds.

## Style and story (see [motion-styles.md](../byteversetoon-video/motion-styles.md#shorts))

- Kinetic text leads, with two or three of the other motion styles, so three or four per Short in total (X-ray scan and layered depth suit Shorts well).
- The words sit on top of a full scene: a real place in the background, characters who act or react, and a small story with a payoff. Never big words or a single icon on an empty background.
- Reuse the main video's places, characters and 3D models, recomposed for portrait.

## Checks

Render stills with the safe-zone overlay (`node run.cjs s1 stills 2,12 --safe` in the tech kit), run the audit, then run `templates/python/visual_qa.py` on the portrait MP4 and check its contact sheet at phone size. Deliver the cut and local upload draft for review.
