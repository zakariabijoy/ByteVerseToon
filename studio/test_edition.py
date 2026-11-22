import copy
import json
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from cli import verify
from edition import FORMATS, load_edition, read_json, srt_text, total_frames

SAMPLE = Path(__file__).resolve().parent / "episodes/001"


class EditionTests(unittest.TestCase):
    def setUp(self):
        self.edition = read_json(SAMPLE / "portrait.en.json")

    def validate(self):
        with patch("edition.read_json", return_value=self.edition):
            return load_edition("edition.json")

    def test_both_sample_cuts(self):
        for cut, frames in (("landscape", 660), ("portrait", 400)):
            with self.subTest(cut=cut):
                edition = load_edition(SAMPLE / f"{cut}.en.json")
                self.assertEqual(edition["format"], cut)
                self.assertEqual(total_frames(edition), frames)
        self.assertEqual(FORMATS, {"landscape": (1920, 1080), "portrait": (1080, 1920)})

    def test_bangla_caption_and_scene_offset(self):
        self.edition["language"] = "bn"
        self.edition["scenes"][1]["captions"][0]["text"] = "এবার ৩১ দেখুন।"
        self.assertIn("2\n00:00:03,000 --> 00:00:06,500\nএবার ৩১ দেখুন।", srt_text(self.validate()))

    def test_caption_ranges(self):
        scene = self.edition["scenes"][0]
        cue = scene["captions"][0]
        scene["captions"].append({"startFrame": 4, "endFrame": 8, "text": "overlap"})
        with self.assertRaisesRegex(ValueError, "caption overlaps"):
            self.validate()
        scene["captions"].pop()
        cue["endFrame"] = scene["durationInFrames"] + 1
        with self.assertRaisesRegex(ValueError, "exceeds its scene"):
            self.validate()

    def test_measured_timing_requires_safe_local_audio(self):
        self.edition["timing"] = "measured"
        with self.assertRaisesRegex(ValueError, "needs scene audio"):
            self.validate()
        for index, scene in enumerate(self.edition["scenes"]):
            scene["audio"] = f"voice/voice{index}.wav"
        self.validate()
        for unsafe_path in ("../a.wav", "https://example.com/a.wav", "C:/a.wav", "voice\\a.wav"):
            with self.subTest(path=unsafe_path), self.assertRaisesRegex(ValueError, "media-relative"):
                self.edition["scenes"][0]["audio"] = unsafe_path
                self.validate()

    def test_search_requires_sorted_values_and_valid_probe(self):
        scene = self.edition["scenes"][0]
        original = copy.deepcopy(scene["visual"])
        scene["visual"]["values"].reverse()
        with self.assertRaisesRegex(ValueError, "sorted integers"):
            self.validate()
        scene["visual"] = original
        scene["visual"]["probe"] = 8
        with self.assertRaisesRegex(ValueError, "invalid active search range"):
            self.validate()

    def test_verify_accepts_ffprobe_side_data_and_checks_frame_count(self):
        args = SimpleNamespace(video=Path(__file__), preview_resolution=True)
        probe = {"streams": [{"codec_type": "video", "codec_name": "h264", "width": 540,
                              "height": 960, "avg_frame_rate": "30/1"}]}
        tools = {"ffprobe": "ffprobe", "ffmpeg": "ffmpeg"}
        for count in (400, 399):
            report = {"streams": [{"nb_read_frames": str(count), "side_data_list": [{}]}]}
            with patch("cli.subprocess.check_output", side_effect=[json.dumps(probe), json.dumps(report)]):
                if count == 400:
                    with patch("builtins.print") as output:
                        verify(args, self.edition, tools)
                        self.assertEqual(json.loads(output.call_args.args[0])["decoded_frames"], 400)
                else:
                    with self.assertRaisesRegex(ValueError, "Decoded frame count differs"):
                        verify(args, self.edition, tools)


if __name__ == "__main__":
    unittest.main()
