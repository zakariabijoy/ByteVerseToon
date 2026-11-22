"""ByteVerseToon Hybrid Studio command line. Runs locally unless Bangla TTS is explicitly selected."""

import argparse
import json
import os
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

from edition import FORMATS, FPS, check_audio, load_edition, read_json, require, srt_text, total_frames

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "templates/remotion-three"
CONFIG = ROOT / "config/local.json"


def write_text(path, text):
    with path.open("x", encoding="utf-8", newline="\n") as output:
        output.write(text)


def write_json(path, document):
    write_text(path, json.dumps(document, ensure_ascii=False, indent=2) + "\n")


def render(args, edition, config):
    final = args.command == "render"
    if final:
        require(args.preview_approved, "Final render needs approval of this revision's animated, narrated preview")
        require(edition["timing"] == "measured", "Final render needs measured narration timing")
    still = getattr(args, "still", None)
    if still is not None:
        require(0 <= still < total_frames(edition), "Still frame is outside the edition timeline")
    check_audio(edition, args.media, config["ffprobe"])
    remotion = TEMPLATE / "node_modules/@remotion/cli/remotion-cli.js"
    require(remotion.is_file(), "Install the locked Remotion template dependencies first")
    if args.browser:
        require(args.browser.is_file(), f"Browser executable not found: {args.browser}")
    node = args.node or config.get("node", "node")
    output = args.out.resolve()
    if args.media:
        require(not output.is_relative_to(args.media.resolve()), "Choose an output directory outside --media")
    output.mkdir(parents=True, exist_ok=False)
    props = output / "render-props.json"
    write_json(props, {"edition": edition})
    composition = {"landscape": "StudioLandscape", "portrait": "StudioPortrait"}[edition["format"]]
    filename = "video.mp4" if final else "preview.mp4"
    options = ["--codec=h264", "--audio-codec=aac", "--pixel-format=yuv420p", "--concurrency=2"]
    if still is not None:
        filename = "preview.png"
        options = [f"--frame={still}", "--image-format=png"]
    elif not final:
        options += ["--scale=0.5"]
    if args.browser:
        options += [f"--browser-executable={args.browser.resolve()}"]
    if args.media:
        options += [f"--public-dir={args.media.resolve()}"]
    subprocess.run([node, str(remotion), "still" if still is not None else "render",
                    "studio/index.tsx", composition, str(output / filename),
                    f"--props={props}", "--gl=angle", *options], cwd=TEMPLATE, check=True)


def verify(args, edition, config):
    video = args.video.resolve(strict=True)
    ffprobe = config["ffprobe"]
    command = [sys.executable, str(ROOT / "templates/python/probe_video.py"), str(video),
               "--ffmpeg", config["ffmpeg"], "--ffprobe", ffprobe]
    result = json.loads(subprocess.check_output(command, text=True))
    streams = result["streams"]
    picture = next((stream for stream in streams if stream["codec_type"] == "video"), {})
    width, height = FORMATS[edition["format"]]
    if args.preview_resolution:
        width, height = width // 2, height // 2
    require((picture.get("width"), picture.get("height")) == (width, height), "Video resolution differs from edition")
    require(picture.get("codec_name") == "h264", "Expected H.264 video")
    require(Fraction(picture.get("avg_frame_rate", "0")) == FPS, "Video frame rate differs from edition")
    frame_data = subprocess.check_output(
        [ffprobe, "-v", "error", "-select_streams", "v:0", "-count_frames",
         "-show_entries", "stream=nb_read_frames", "-of", "json", str(video)], text=True,
    )
    decoded = json.loads(frame_data).get("streams", [])
    frame_count = total_frames(edition)
    require(decoded and str(decoded[0].get("nb_read_frames")) == str(frame_count),
            "Decoded frame count differs from edition")
    if any("audio" in scene for scene in edition["scenes"]):
        require(any(stream["codec_type"] == "audio" and stream["codec_name"] == "aac"
                    for stream in streams), "Expected an AAC audio stream")
    result.update(edition=edition["episode"], revision=edition["revision"],
                  language=edition["language"], decoded_frames=frame_count)
    print(json.dumps(result, indent=2))


def narrate(args, edition, config):
    output = args.out.resolve()
    python = config.get("python", sys.executable)
    environment = os.environ.copy()
    if edition["language"] == "en":
        workspace = environment.get("BVT_WORKSPACE") or config.get("workspace")
        runtime = environment.get("BVT_VOICE_RUNTIME") or config.get("voiceRuntime")
        if not runtime and workspace:
            runtime = str(Path(workspace) / "shared/runtime/neural-voice")
        require(runtime and Path(runtime).is_dir(), "Set BVT_VOICE_RUNTIME or configure the local Kokoro runtime")
        environment["BVT_VOICE_RUNTIME"] = str(Path(runtime).resolve())
        output.mkdir(parents=True, exist_ok=False)
        subprocess.run([python, str(ROOT / "scripts/neural_speech.py"), str(args.edition.resolve()),
                        str(output)], env=environment, check=True)
    else:
        require(args.bangla_online, "Bangla generation sends narration text to Microsoft. Use --bangla-online to opt in.")
        require(args.edge_python, "Supply --edge-python for the existing approved edge-tts environment")
        output.mkdir(parents=True, exist_ok=False)
        for index, scene in enumerate(edition["scenes"]):
            subprocess.run([args.edge_python, "-m", "edge_tts", "--voice", "bn-BD-NabanitaNeural",
                            "--rate=+0%", "--pitch=+0Hz", f"--text={scene['narration']}",
                            "--write-media", str(output / f"voice{index}.mp3")], check=True)


def prepare(args, edition):
    references = {}
    for key in ("video", "thumbnail"):
        path = getattr(args, key)
        if path:
            require(path.is_file(), f"Missing {key}: {path}")
            references[key] = str(path.resolve())
    args.out.mkdir(parents=True, exist_ok=False)
    document = {
        "channel": "ByteVerseToon",
        **{key: edition[key] for key in ("episode", "revision", "format", "language", "title", "description", "timing")},
        "runtimeSeconds": total_frames(edition) / FPS,
        "localMedia": references,
        "review": "pending",
        "publication": "not_requested",
    }
    if edition["captionMode"] != "none":
        document["captions"] = f"captions.{edition['language']}.srt"
        write_text(args.out / document["captions"], srt_text(edition))
    write_json(args.out / "upload-draft.json", document)


def parser():
    cli = argparse.ArgumentParser(description=__doc__)
    commands = cli.add_subparsers(dest="command", required=True)
    for name, help_text in {
        "validate": "Check edition, timeline and optional local narration",
        "narrate": "Generate narration in a fresh local directory",
        "preview": "Render a half-resolution MP4 or a single full-size PNG",
        "render": "Render the approved full-resolution H.264/AAC cut",
        "verify": "Fully decode an MP4 and confirm its technical properties",
        "captions": "Write a new UTF-8 SRT sidecar",
        "prepare": "Create a local upload draft and caption sidecar",
    }.items():
        command = commands.add_parser(name, help=help_text)
        command.add_argument("edition", type=Path)
        if name in ("validate", "preview", "render"):
            command.add_argument("--media", type=Path)
        if name in ("validate", "preview", "render", "verify"):
            command.add_argument("--ffprobe")
        if name == "verify":
            command.add_argument("--ffmpeg")
        if name in ("narrate", "preview", "render", "captions", "prepare"):
            command.add_argument("--out", type=Path, required=True)
        if name in ("preview", "render"):
            command.add_argument("--node")
            command.add_argument("--browser", type=Path)
        if name == "preview":
            command.add_argument("--still", type=int)
        if name == "render":
            command.add_argument("--preview-approved", action="store_true")
        if name == "verify":
            command.add_argument("video", type=Path)
            command.add_argument("--preview-resolution", action="store_true")
        if name == "narrate":
            command.add_argument("--bangla-online", action="store_true")
            command.add_argument("--edge-python")
        if name == "prepare":
            command.add_argument("--video", type=Path)
            command.add_argument("--thumbnail", type=Path)
    return cli


def main():
    cli = parser()
    args = cli.parse_args()
    try:
        edition = load_edition(args.edition)
        config = read_json(CONFIG) if CONFIG.is_file() else {}
        for name in ("ffprobe", "ffmpeg"):
            config[name] = getattr(args, name, None) or config.get(name) or name
        if args.command == "validate":
            check_audio(edition, args.media, config["ffprobe"])
            print(f"{edition['episode']} {edition['revision']} {edition['format']} {edition['language']}: "
                  f"{total_frames(edition)} frames at {FPS} fps ({edition['timing']} timing)")
        elif args.command == "narrate":
            narrate(args, edition, config)
        elif args.command in ("preview", "render"):
            render(args, edition, config)
        elif args.command == "verify":
            verify(args, edition, config)
        elif args.command == "captions":
            require(edition["captionMode"] != "none", "Caption mode is none")
            write_text(args.out, srt_text(edition))
        elif args.command == "prepare":
            prepare(args, edition)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        cli.exit(1, f"Studio: {error}\n")


if __name__ == "__main__":
    main()
