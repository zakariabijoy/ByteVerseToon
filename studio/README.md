# ByteVerseToon Hybrid AI Content Creation Studio

The Studio takes a sourced brief through scripting, narration, motion, caption
alignment and local upload preparation. Start with the [canonical video skill](../.agents/skills/byteversetoon-video/SKILL.md)
and [production workflow](../production/workflow.md). Recurring stories use
the [existing story-first workflow](../production/storytelling-series-workflow.md).

## Agent skills

| Stage | Modules |
| --- | --- |
| Evidence | [Topic research](../.agents/skills/bvt-topic-research/SKILL.md), [software tutorials](../.agents/skills/bvt-software-tutorial/SKILL.md), [tech reviews](../.agents/skills/bvt-tech-review/SKILL.md), [AI tool testing](../.agents/skills/bvt-ai-tool-testing/SKILL.md) |
| Authoring | [Scriptwriting](../.agents/skills/bvt-scriptwriting/SKILL.md), [Remotion animation](../.agents/skills/bvt-remotion-animation/SKILL.md), [Three.js visualization](../.agents/skills/bvt-three-visualization/SKILL.md) |
| Delivery | [Captions](../.agents/skills/bvt-captions/SKILL.md), [Shorts repurposing](../.agents/skills/bvt-shorts-repurposing/SKILL.md), [publishing preparation](../.agents/skills/bvt-publishing-preparation/SKILL.md) |

Skills live in `.agents/skills`. In clients with project skill discovery, invoke
the matching `$bvt-...` skill. Other agents can open the linked files directly.
The brief, script and edition JSON are the handoffs. Each module can run on its
own stage and accepts existing work from that stage's predecessor.

## Windows setup

Use PowerShell from the checkout root. Activate Node **24.22.1**, npm **11.19.1**
and Python **3.12.14** from your existing installations. If a Windows Node shim
cannot find the pinned version, prepend the actual installation directory to
`$env:Path` for this session. The Windows Python Store alias may likewise need
to be replaced with the path to the actual runtime. FFmpeg, FFprobe and voice
runtimes are separate. Start from [local.example.json](../config/local.example.json)
if you need a new ignored `config/local.json`. Use actual executable paths and
`BVT_WORKSPACE` for the media workspace. Run the existing
`scripts/Check-Environment.ps1` to compare configured runtime baselines.

```powershell
node --version
npm --version
python --version
npm --prefix .\templates\remotion-three ci
npm --prefix .\templates\remotion-three run check:studio
npm --prefix .\templates\remotion-three run studio:hybrid
```

Run `npm ci` during initial setup of this template. npm replaces the target
`node_modules` during `ci`. Use a fresh checkout for lockfile validation when
you need to preserve an existing install. All compositions share the template's
committed lockfile. The original standalone `studio`, `check` and `render`
commands continue to use `GlassProp`. The `studio:hybrid` and `check:studio`
commands run from the checkout with access to shared brand tokens and samples.
Remotion can use its
matching headless browser or an installed Chromium executable supplied through
`--browser`. If Webpack reports an exclamation mark in the temporary path,
set `TEMP` and `TMP` for the session to a writable directory with a plain path.

## Preview Episode 001

[Episode 001](episodes/001/README.md) demonstrates binary search with independent
English regular and Short cuts. The included timings are draft estimates for a
silent motion preview. Open either composition in Remotion Studio or use:

```powershell
$cut = '.\studio\episodes\001\landscape.en.json'
python .\studio\cli.py validate $cut
python .\studio\cli.py preview $cut --out .\work\001-landscape-preview
python .\studio\cli.py verify $cut .\work\001-landscape-preview\preview.mp4 --preview-resolution
python .\studio\cli.py prepare $cut --out .\work\001-landscape-upload-draft
```

Change `$cut` to `portrait.en.json` and use fresh output directories for the Short.
`preview --still 24` renders one full-resolution frame. Animated previews use
half resolution. `--node`, `--browser`, `--ffprobe` and `--ffmpeg` overrides are
available on commands that use those tools. Run `python .\studio\cli.py --help`
or add `--help` to a command for its flags.

## Narration and delivery

1. Copy an edition to a new version in your media workspace. Keep separate
   manifests per aspect ratio and language. The existing
   [narration setup](../.agents/skills/byteversetoon-video/voice-setup.md) describes
   the approved voice runtimes. Keep supplied narration as the source when
   available. Recurring stories use supplied recordings after story approval.
2. For English generation, set `BVT_VOICE_RUNTIME` or the machine's
   `voiceRuntime` configuration and run
   `python .\studio\cli.py narrate $cut --out $audioDir` against a fresh local
   directory. It runs the existing Kokoro Heart helper at speed 0.98. The helper
   writes `voice0.wav`, `voice1.wav`, etc. in scene order, plus measured durations.
3. For a requested Bangla cut, create a separate `language: "bn"` manifest
   with adapted narration and captions. For approved online Nabanita synthesis,
   run `python .\studio\cli.py narrate $cut --out $audioDir --bangla-online --edge-python $edgePython`
   using the existing approved edge-tts environment. This sends the Bangla
   narration text to Microsoft and writes numbered MP3 files. Measure each clip
   with FFprobe. Check pronunciation and Bengali font shaping on the actual
   render. Keep English and Bangla media in separate directories.
4. Add each clip's path relative to its dedicated media directory to the scene's
   `audio` field. Round scene frames up from measured clip length at 30 fps,
   allowing only intentional head or tail time, then align cues to the recording.
   Set `timing` to `measured`. Pass `--media $assetDir` to validate and preview
   where `$assetDir` is the edition asset directory served to Remotion.
5. Review the animated preview with actual audio and captions. After approval
   of that revision run `python .\studio\cli.py render $cut --media $assetDir --preview-approved --out $deliveryDir`.
   Run `verify $cut <video.mp4>` for full technical decode, H.264, required AAC,
   dimensions, fps and decoded frame count. Record creative and full listening
   review separately.
6. `captions $cut --out <captions.srt>` writes an exclusive UTF-8 sidecar.
   `prepare $cut --out <new-directory> --video <video.mp4> --thumbnail <image>`
   writes a local metadata draft and applicable SRT. The video and thumbnail
   arguments are optional local references. Review platform-specific metadata
   before any later authorized publication.

## Edition format

An edition is a UTF-8 JSON document with `schemaVersion: 1`, an episode ID
and revision slug, a title and description. Set `format` to `landscape` or
`portrait`, `language` to `en` or `bn`, `timing` to `draft` or `measured`,
and `captionMode` to `sidecar`, `burned` or `none`. Burned captions also have
an SRT export. The order of `scenes` defines the timeline.

Scene fields are a unique `id`, `title`, `detail`, `narration`,
`durationInFrames`, optional `audio`, `captions`, and `visual`.
Each caption has `startFrame`, exclusive `endFrame`, and `text` relative
to its scene. Audio uses media-relative WAV or MP3 paths with forward
slashes. Keep filenames and subdirectory names to letters, digits,
underscores and hyphens. See the sample JSON for a `binary-search` visual.
Use `{"kind":"text"}` for a callout, or add a topic-specific visual to the
template and its validator. Reuse `GlassPanel` and `GlassTile` with the canonical
[brand tokens](../production/brand-theme.json). The 16:9 cut uses adjacent
copy and mechanism. The 9:16 cut stacks them with room for mobile overlays.

The Studio CLI renders Remotion compositions. For a production that needs
HyperFrames, use the existing [hybrid workflow](../production/workflow.md#framework-choice)
and keep one master responsible for narration and captions.

## Validation

```powershell
python -m unittest discover -s studio -p 'test_*.py'
python .\studio\episodes\001\demo.py
npm --prefix .\templates\remotion-three run check:studio
```

Keep generated media in ignored `work/` or the local media workspace. Use a
fresh output path for each attempt. Keep source edits, recorded review and
publication authorization tied to the exact revision.
