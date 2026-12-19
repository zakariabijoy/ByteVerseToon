# Episode 07 — সত্যি বলার শাস্তি

Supplied recording: 118.32 seconds, unedited. The video is 3,618 frames at
30fps (120.6 seconds) and ends on a short silent cow gag after the narration.

Source canvas is 1080x1920. Put the files in `media-manifest.json` into
`animation/public/`, then from `animation/`:

1. `npm ci --ignore-scripts`
2. `python scripts/analyze_voice.py public/voiceover-original.wav src/voice-envelope.json`
3. `python scripts/make_timing.py` (captions and timing)
4. `python scripts/make_sound.py` (original score and effects, needs numpy)
5. `node scripts/review.cjs video out/<new-folder> 0.5`
6. `python scripts/master_audio.py ffmpeg out/<new-folder>`

`src/Shots.tsx` holds every shot in order, with times in seconds. The rig comes
from episode 06 with Tanvir added. Mouth patches now use colours sampled from
each pose. After the manager removes his glasses he is shown only as a dark
foreground shape, because his artwork always wears them.

Word timing inside each line is proportional, not verified word or phoneme
sync. Technical checks are not a listening or creative approval. Publishing
needs an explicit request.
