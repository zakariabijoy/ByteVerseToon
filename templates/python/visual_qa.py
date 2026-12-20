"""Visual QA for a finished ByteVerseToon export. Standard library + FFmpeg only.

Checks what technical verification misses:
  * export settings: resolution, frame rate, video bitrate (YouTube upload guidance)
  * Shorts UI zones: something keeps changing inside the bottom/right area that the
    Shorts/Reels interface covers (usually captions or labels placed too low)
  * dead stage: horizontal bands of the frame that never change (unused space)
  * a phone-size contact sheet, with the Shorts UI zones shaded for portrait video

It reports warnings for a person to look at. It is not creative approval.

  python visual_qa.py video.mp4 [--out qa-folder] [--fps 2] [--frames 24]
"""
import argparse
import json
import subprocess
from pathlib import Path

# Fractions of frame height/width; keep in sync with SHORTS in the tech kit lib.js and
# production/quality-profile.json "safeZones".
SAFE = {'top': 150 / 1920, 'bottom': 1440 / 1920, 'right': 930 / 1080, 'right_from': 860 / 1920}
# Video bitrate below which an upload is likely to look soft/banded after YouTube re-encodes it.
# Flat CRF-16 animation legitimately lands around 2.5-3 Mbps (Shorts) and 6-8 Mbps (1440p), so these are
# floors that catch over-compressed exports, not targets.
MIN_KBPS = {1080: 3500, 1440: 5000, 1920: 2000}  # keyed by height (1920 = vertical 1080x1920)
BANDS = 12
# Named explicitly: FFmpeg builds without a Fontconfig setup (common on Windows) crash in drawtext.
FONTS = ('C:/Windows/Fonts/arial.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf',
         '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')


def probe(ffprobe, video):
    out = subprocess.run([ffprobe, '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                          'stream=width,height,r_frame_rate,bit_rate:format=duration,bit_rate',
                          '-of', 'json', str(video)], check=True, capture_output=True, text=True)
    j = json.loads(out.stdout)
    s, f = j['streams'][0], j['format']
    num, den = s['r_frame_rate'].split('/')
    kbps = int(s.get('bit_rate') or f.get('bit_rate') or 0) // 1000
    return {'width': s['width'], 'height': s['height'], 'fps': round(int(num) / int(den), 2),
            'duration': float(f['duration']), 'video_kbps': kbps}


def gray_frames(ffmpeg, video, fps, w, h):
    raw = subprocess.run([ffmpeg, '-v', 'error', '-i', str(video), '-vf', f'fps={fps},scale={w}:{h}:flags=area',
                          '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], check=True, capture_output=True).stdout
    n = len(raw) // (w * h)
    return [raw[i * w * h:(i + 1) * w * h] for i in range(n)]


def row_diffs(frames, w, h, x0=0.0, x1=1.0):
    """Per sampled step, the mean abs change of each pixel row (optionally only columns x0..x1)."""
    c0, c1 = int(x0 * w), int(x1 * w)
    out = []
    for a, b in zip(frames, frames[1:]):
        out.append([sum(abs(p - q) for p, q in zip(a[y * w + c0:y * w + c1], b[y * w + c0:y * w + c1])) / max(1, c1 - c0)
                    for y in range(h)])
    return out


def region_activity(diffs, h, y0, y1, thresh=4.0):
    """Share of sampled steps in which rows y0..y1 visibly changed (mean abs diff > thresh)."""
    r0, r1 = int(y0 * h), max(int(y0 * h) + 1, int(y1 * h))
    active = sum(sum(step[r0:r1]) / (r1 - r0) > thresh for step in diffs)
    return active / max(1, len(diffs))


def contact_sheet(ffmpeg, video, out, info, frames):
    portrait = info['height'] > info['width']
    tw = 270 if portrait else 480
    th = round(tw * info['height'] / info['width'])
    cols = 6 if portrait else 4
    rows = -(-frames // cols)
    fps = frames / max(info['duration'], 0.1)
    vf = f'fps={fps:.5f},scale={tw}:{th}'
    if portrait:
        top, bot = round(SAFE['top'] * th), round(SAFE['bottom'] * th)
        rx, ry = round(SAFE['right'] * tw), round(SAFE['right_from'] * th)
        vf += (f",drawbox=0:0:{tw}:{top}:red@0.18:t=fill,drawbox=0:{bot}:{tw}:{th - bot}:red@0.18:t=fill"
               f",drawbox={rx}:{ry}:{tw - rx}:{bot - ry}:red@0.18:t=fill")
    font = next((f for f in FONTS if Path(f).is_file()), None)
    fontfile = "fontfile='" + font.replace(':', '\\:') + "':" if font else ''
    stamp = f",drawtext={fontfile}text='%{{pts\\:hms}}':x=4:y=4:fontsize=16:fontcolor=yellow:box=1:boxcolor=black"
    tile = f",tile={cols}x{rows}"
    for chain in (vf + stamp + tile, vf + tile):  # drawtext can fail or crash without a usable font
        r = subprocess.run([ffmpeg, '-v', 'error', '-y', '-i', str(video), '-vf', chain, '-frames:v', '1', str(out)],
                           capture_output=True, text=True, encoding='utf-8', errors='replace')
        if r.returncode == 0:
            return
    raise RuntimeError(f'FFmpeg could not make the contact sheet (exit {r.returncode}): {r.stderr.strip()}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video', type=Path)
    ap.add_argument('--out', type=Path, help='folder for sheet.jpg and visual-qa.json (default: next to the video)')
    ap.add_argument('--fps', type=float, default=2.0, help='samples per second for motion checks')
    ap.add_argument('--frames', type=int, default=24, help='frames in the contact sheet')
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--ffprobe', default='ffprobe')
    a = ap.parse_args()
    if not a.video.is_file():
        ap.error('video does not exist')
    out = a.out or a.video.with_name(a.video.stem + '-qa')
    out.mkdir(parents=True, exist_ok=True)

    info = probe(a.ffprobe, a.video)
    portrait = info['height'] > info['width']
    warnings = []

    if not portrait and info['height'] < 1440:
        warnings.append(f"Main video is {info['width']}x{info['height']}. Render at 2560x1440 so YouTube serves its higher-quality codec.")
    if portrait and (info['width'], info['height']) != (1080, 1920):
        warnings.append(f"Vertical video is {info['width']}x{info['height']}, expected 1080x1920.")
    floor = MIN_KBPS.get(info['height'])
    if floor and info['video_kbps'] and info['video_kbps'] < floor:
        warnings.append(f"Video bitrate {info['video_kbps']} kbps is below {floor} kbps. Export with CRF 16, -tune animation, aq-mode=3.")

    w, h = (54, 96) if portrait else (96, 54)
    frames = gray_frames(a.ffmpeg, a.video, a.fps, w, h)
    full = row_diffs(frames, w, h)
    bands = [round(region_activity(full, h, i / BANDS, (i + 1) / BANDS), 2) for i in range(BANDS)]
    zones = {}
    if portrait:
        zones['bottom_ui'] = round(region_activity(full, h, SAFE['bottom'], 1), 2)
        zones['right_ui'] = round(region_activity(row_diffs(frames, w, h, SAFE['right'], 1), h, SAFE['right_from'], SAFE['bottom']), 2)
        if zones['bottom_ui'] > 0.15:
            warnings.append(f"The bottom {round((1 - SAFE['bottom']) * 100)}% changes in {round(zones['bottom_ui'] * 100)}% of samples. "
                            "The Shorts/Reels title and channel name cover it: move captions and labels above "
                            f"{round(SAFE['bottom'] * 100)}% of the height.")
        if zones['right_ui'] > 0.25:
            warnings.append("Something keeps changing under the Shorts like/comment/share buttons (right edge).")
        stage = [i for i in range(BANDS) if 0.25 <= (i + 0.5) / BANDS <= 0.8]
    else:
        stage = [i for i in range(BANDS) if 0.15 <= (i + 0.5) / BANDS <= 0.85]
    dead = [i for i in stage if bands[i] < 0.03]
    if len(dead) >= 2:
        span = f"{round(min(dead) / BANDS * 100)}-{round((max(dead) + 1) / BANDS * 100)}%"
        warnings.append(f"{len(dead)} of {len(stage)} bands in the main stage area almost never change (around {span} of the height). "
                        "Scale the subject up or move it there so the frame is used.")

    sheet = out / 'sheet.jpg'
    contact_sheet(a.ffmpeg, a.video, sheet, info, a.frames)
    report = {'video': str(a.video), **info, 'portrait': portrait, 'band_activity_top_to_bottom': bands,
              'ui_zone_activity': zones, 'warnings': warnings, 'sheet': str(sheet),
              'note': 'Heuristic visual checks for a person to review; not creative or listening approval.'}
    (out / 'visual-qa.json').write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding='utf-8')
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
