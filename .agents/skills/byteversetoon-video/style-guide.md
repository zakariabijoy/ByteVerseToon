# ByteVerseToon style guide (2026-12-20)

Concrete numbers for every series. Written from a frame-by-frame review of System Design Ep 7, Fast Charging and জীবনের অদ্ভুত গল্প Ep 7. The current brief can override any of it.

## 1. Shared rules

### Shorts / Reels layout (1080×1920)

| Band | Height (px) | Use |
|---|---|---|
| Top UI | 0 to 150 | Background only. Small wordmark allowed. |
| Title | 150 to 470 | Headline, 1 or 2 lines, 70 to 80 px |
| **Stage** | **470 to 1300** | The subject. Fill it: hero object 600 to 800 px tall or wide. |
| Caption | 1300 to 1430 | Caption centre at about 1365 px |
| Bottom UI | 1440 to 1920 | Covered by title, channel and music. Background colour only; no text, faces or key action. |
| Right UI | x 930 to 1080, y 860 to 1440 | Like/comment/share buttons. No text or key action. |

These numbers live in `SHORTS` in `templates/tech-explainer/kit/lib.js`, in `production/quality-profile.json` → `safeZones`, and in `templates/python/visual_qa.py`. Change all three together.

- Compose Shorts for portrait from the start: stack devices vertically (phone above server) instead of shrinking a 16:9 side-by-side layout.
- `cfg.stage` / `cfg.stageDy` in the kit zoom and move whole scenes. They suit single-subject scenes; two-subject scenes must be laid out larger, because zoom alone clips the sides.
- Decorative shapes may sit in the bottom UI band, but never let the stage go empty to make room for them.

- Fill the background too: a real place with characters and a small story, as rich as the main video. Big words over a plain background with one icon were rejected (Dec 2026). See [motion-styles.md](motion-styles.md#shorts).

### Main video layout (16:9, authored at 1920×1080, rendered at 2560×1440)

- Title at the top (about 105 px), stage 180 to 900 px, caption centre about 978 px.
- Hero object fills 50 to 60% of the frame height. When the topic is a table, ledger or graph, it fills the frame and its smallest text is 36 px or more.
- Mix shot types inside every section: wide (context), close-up (the detail being explained), split screen (comparison), follow shot (a request, electron or message travelling). No more than three consecutive shots with the same layout.
- Use the scene push-in (`z` in `makeFilm`) and cut on narration beats.

### Text and captions

- Minimum text size: 36 px at 1080p main, 34 px in Shorts. Labels inside props count. The kit audit flags anything smaller.
- Captions: 1 or 2 lines, at most 4 to 6 words a line (`capWords`, `capChars`), break by phrase, never leave one orphan word on the second line.
- Hard cut between captions. No cross-fade: overlapping half-transparent lines read as a glitch.
- Captions sit on a panel or carry a dark outline / shadow so they read over any background. Highlight one keyword with the series accent.

### Motion

- Something meaningful changes every 2 to 4 seconds: a cut, a push-in, a state change, a label popping in. Idle blinking, bobbing or a slow zoom on a static frame does not count.
- Animate the mechanism the narration describes, at the moment it is said.
- Camera: keyframed push-ins and pans that follow the subject (packet, ledger row, speaking face), parallax between background and cast layers, light shake only on impact beats. Transitions are a whip-pan, a light-leak wipe or a zoom punch (0.3 to 0.45 s), each with a whoosh. Patterns and timings: `templates/visual-upgrades/README.md`.
- Motion styles: every long video uses all nine and one leads per series; each Short uses three or four. The plan and the classy finish rules are in [motion-styles.md](motion-styles.md). Use one kind of transition per video.
- Captions may be word-synced: the spoken word gets the accent box with a small pop, upcoming words of the same group wait dimmed. Still a hard cut between groups.
- Thumbnails come from the one `thumbnail(cfg)` layout in `templates/visual-upgrades/thumbnail.html`: series tag + episode pill, 2-line headline with one highlighted word, hero on the right, one sticker, avatar + wordmark.

### Colour

- Each series keeps one palette across main video, Shorts and thumbnails.
- AI-generated backgrounds from different runs get one shared colour grade (an ffmpeg `lut3d` or a shared Remotion filter) so they look like one world.

### Export

`production/quality-profile.json` → `export`: main 2560×1440, Shorts 1080×1920, 30 fps, x264 `-preset slow -crf 16 -tune animation -x264-params aq-mode=3 -g 15 -bf 2`, yuv420p BT.709, AAC 320k 48 kHz. Frames go to FFmpeg as PNG or JPEG quality 0.98, never 0.93 or lower. After rendering, run `templates/python/visual_qa.py` and fix its warnings.

## 2. System Design

- **Look:** navy background with the cyan blueprint grid and perspective floor from Ep 7, lime keyword highlight, glossy device and server cards.
- **Lead motion style:** animated flow diagram on glass cards, with an isometric city for the shot of the whole system.
- **Series accent:** cyan. Title card and thumbnails carry a small "সিস্টেম ডিজাইন" tag with the episode number.
- **Host:** the Byte robot mascot appears at every section change and reacts (confused, aha, warning). It is the face of the series and belongs on the thumbnail.
- **Recurring props:** phone app (SnackDash style), server with face, ledger table, request packet with tag chip, receipt. When a ledger or table is the topic, zoom in until its text is 36 px or more.
- **Avoid:** nearly empty frames (one small phone in the middle of navy), and long runs of "title + one object + caption pill".
- **Shorts:** same navy palette as the main video (not the yellow paper). Stack phone above server in portrait.

## 3. Tech Explainer

- **Look:** navy illustrated depth from the approved battery revision 03 ([approved-navy-explainer.md](approved-navy-explainer.md)).
- **Motion styles:** an equal mix of all nine, chosen by scene. The X-ray scan suits gadgets and layered depth suits openings.
- **Series accent:** lime. Its own title card and a "টেক এক্সপ্লেইনার" tag so it does not look identical to System Design.
- **Strengths to keep:** physical metaphors with characters (Dhaka bus for lithium ions, ghost for heat, flame face). Give the intro and the ending the same density and motion as the best middle scenes.
- **Thumbnails:** a face or emotion on the device or charger beats a plain object. Every number on a thumbnail must match the video (Fast Charging Short thumbnails said 240W for a 120W video).
- **Shorts:** same navy palette as the main video; the bright yellow paper look stays for thumbnails only, unless the user picks otherwise for a whole series.

## 4. জীবনের অদ্ভুত গল্প

Read [storytelling-series.md](storytelling-series.md) for story, cast and audio rules. Visual rules:

- **Lead motion style:** camera journey, with layered depth inside the painted backgrounds. All nine styles appear, drawn in the painted look; diagrams and 3D get short moments that serve the story.
- **Cast:** Rafi, Sajid, Tanvir, Maya, Karim Chacha, as in their approved sheets. New characters use the existing style reference and an image prompt like `tanvir-image-prompt.txt`.
- **Character sheets:** for each main character keep a pose sheet and an 8-expression sheet (neutral, happy, sad, angry, surprised, worried, smug, speaking) with 5 or 6 mouth shapes per pose for lip sync.
- **Lip sync:** drive mouth shapes from the supplied recording with Rhubarb Lip Sync (`--recognizer phonetic`, which is language independent). Until that is in place, do not claim lip sync.
- **Shots:** each scene uses at least two of: establishing wide, two-shot, close-up on a face, close-up on hands/phone, over-the-shoulder. Slow push-in on reveal lines.
- **Captions:** centre at 58 to 70% of the height (about 1120 to 1340 px at 1080×1920), never below 1440 px. Hard cut between captions. Strong navy outline. Speaker name above the line in the speaker's colour.
- **Overlays (chat cards, phones):** never cover a speaking face; start a chat card with its first message already visible, never an empty box.
- **Grade:** one warm grade on every background so office, hallway and tea stall match.
- **Cover:** keep the current approach (big yellow title block, two characters with clear emotion, question at the bottom above 75% height).

## 5. Checklist before showing a preview

- [ ] `node run.cjs <film> audit 0.5` clean, or each warning explained (tech kit)
- [ ] Shorts stills checked with `--safe`
- [ ] Contact sheet looked at phone size: every frame has one clear subject that fills the stage
- [ ] Shorts: every shot has a full background, a character and a step of the story, as rich as the main video
- [ ] No caption cross-fades, orphan words or empty cards
- [ ] Thumbnail checked at 168×94 and its numbers match the video
- [ ] After the final render: `visual_qa.py` warnings fixed or explained
