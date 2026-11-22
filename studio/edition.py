"""Validate the Studio edition contract and derive its caption timeline."""

import json
import re
import subprocess
from pathlib import Path

FPS = 30
FORMATS = {"landscape": (1920, 1080), "portrait": (1080, 1920)}
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
MEDIA_PATH = re.compile(r"(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(?:wav|mp3)", re.I)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))


def has_text(value):
    return isinstance(value, str) and bool(value.strip())


def is_int(value, minimum=0):
    return type(value) is int and value >= minimum


def validate_visual(visual, label):
    require(isinstance(visual, dict), f"{label}: visual must be an object")
    if visual.get("kind") == "text":
        return
    require(visual.get("kind") == "binary-search", f"{label}: unknown visual kind")
    values = visual.get("values")
    require(isinstance(values, list) and 1 <= len(values) <= 7
            and all(type(value) is int and -99 <= value <= 999 for value in values)
            and values == sorted(values), f"{label}: expected 1–7 sorted integers from -99 through 999")
    first, last, probe = (visual.get(key) for key in ("first", "last", "probe"))
    require(all(is_int(index) for index in (first, last, probe))
            and first <= probe <= last < len(values), f"{label}: invalid active search range")
    require(type(visual.get("found")) is bool, f"{label}: found must be a boolean")


def load_edition(path):
    edition = read_json(path)
    require(isinstance(edition, dict) and is_int(edition.get("schemaVersion"))
            and edition["schemaVersion"] == 1, "Expected Studio edition schemaVersion 1")
    for key in ("episode", "revision"):
        value = edition.get(key)
        require(isinstance(value, str) and SLUG.fullmatch(value), f"{key}: use a lowercase slug")
    for key, options in {
        "format": tuple(FORMATS), "language": ("en", "bn"), "timing": ("draft", "measured"),
        "captionMode": ("sidecar", "burned", "none"),
    }.items():
        require(edition.get(key) in options, f"{key}: choose one of {', '.join(options)}")
    for key in ("title", "description"):
        require(has_text(edition.get(key)), f"Missing edition {key}")

    scenes = edition.get("scenes")
    require(isinstance(scenes, list) and scenes, "An edition needs at least one scene")
    seen = set()
    for number, scene in enumerate(scenes, 1):
        label = f"Scene {number}"
        require(isinstance(scene, dict), f"{label}: expected an object")
        scene_id = scene.get("id")
        require(isinstance(scene_id, str) and SLUG.fullmatch(scene_id) and scene_id not in seen,
                f"{label}: expected a unique lowercase scene ID")
        seen.add(scene_id)
        label = f"Scene {scene_id}"
        for key in ("title", "detail", "narration"):
            require(has_text(scene.get(key)), f"{label}: missing {key}")
        frames = scene.get("durationInFrames")
        require(is_int(frames, 1), f"{label}: invalid durationInFrames")
        validate_visual(scene.get("visual"), label)
        if "audio" in scene:
            audio = scene["audio"]
            require(isinstance(audio, str) and MEDIA_PATH.fullmatch(audio),
                    f"{label}: audio must be a media-relative WAV or MP3 path")
        elif edition["timing"] == "measured":
            raise ValueError(f"{label}: measured timing needs scene audio")

        captions = scene.get("captions")
        require(isinstance(captions, list), f"{label}: captions must be an array")
        require(edition["captionMode"] == "none" or captions, f"{label}: missing caption cues")
        previous_end = 0
        for cue in captions:
            require(isinstance(cue, dict), f"{label}: expected a caption object")
            start, end = cue.get("startFrame"), cue.get("endFrame")
            require(is_int(start) and is_int(end) and previous_end <= start < end <= frames,
                    f"{label}: caption overlaps, has no duration, or exceeds its scene")
            caption_text = cue.get("text")
            require(has_text(caption_text) and all(line.strip() for line in caption_text.split("\n"))
                    and "\r" not in caption_text, f"{label}: invalid caption text")
            previous_end = end
    return edition


def total_frames(edition):
    return sum(scene["durationInFrames"] for scene in edition["scenes"])


def clock(frame):
    milliseconds = frame * 1000 // FPS
    seconds, millis = divmod(milliseconds, 1000)
    minutes, sec = divmod(seconds, 60)
    hours, minute = divmod(minutes, 60)
    return f"{hours:02d}:{minute:02d}:{sec:02d},{millis:03d}"


def srt_text(edition):
    blocks = []
    offset = 0
    for scene in edition["scenes"]:
        for cue in scene["captions"]:
            start = clock(offset + cue["startFrame"])
            end = clock(offset + cue["endFrame"])
            blocks.append(f"{len(blocks) + 1}\n{start} --> {end}\n{cue['text'].strip()}\n")
        offset += scene["durationInFrames"]
    return "\n".join(blocks)


def check_audio(edition, media, ffprobe):
    if media is not None:
        require(media.is_dir(), f"Media directory does not exist: {media}")
        media = media.resolve()
    for scene in edition["scenes"]:
        if "audio" not in scene:
            continue
        require(media is not None, "This edition references audio. Supply --media with its local asset directory.")
        audio = (media / scene["audio"]).resolve()
        require(audio.is_relative_to(media) and audio.is_file(), f"Missing or out-of-root audio: {scene['audio']}")
        output = subprocess.check_output(
            [ffprobe, "-v", "error", "-select_streams", "a:0", "-show_entries",
             "stream=duration", "-of", "json", str(audio)], text=True,
        )
        streams = json.loads(output).get("streams", [])
        require(streams and "duration" in streams[0], f"No measurable audio in {scene['audio']}")
        seconds = float(streams[0]["duration"])
        require(0 < seconds <= scene["durationInFrames"] / FPS + 0.00001,
                f"{scene['id']}: audio is empty or exceeds its scene duration")
