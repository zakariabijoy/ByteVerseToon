"""Lay sound effects (and an optional narration/music bed) under a silent render.

python mix.py <video> <out.mp4> <seconds> <events.json> [--sfx DIR] [--bed FILE --bed-start S --bed-vol V]
events.json: [["whoosh", 1.55, 0.8], ["pop", 3.0, 0.8], ...]  name (DIR/name.mp3), start second, volume
Default DIR: assets/sfx (the episode's copied SFX, e.g. click-soft, pop, whoosh, impact-bass-1, notification).
"""
import argparse, json, subprocess
a = argparse.ArgumentParser(); a.add_argument('video'); a.add_argument('out'); a.add_argument('dur', type=float); a.add_argument('events')
a.add_argument('--sfx', default='assets/sfx'); a.add_argument('--bed'); a.add_argument('--bed-start', default='0'); a.add_argument('--bed-vol', default='1.0')
o = a.parse_args(); ev = json.load(open(o.events, encoding='utf-8'))
args = ['ffmpeg', '-y', '-loglevel', 'error', '-i', o.video]; f = []; labels = []
for i, (name, t, vol) in enumerate(ev):
    ms = int(t * 1000); args += ['-i', f'{o.sfx}/{name}.mp3']; f.append(f'[{i+1}:a]volume={vol},adelay={ms}|{ms},apad[s{i}]'); labels.append(f'[s{i}]')
if o.bed:
    n = len(ev) + 1; args += ['-ss', o.bed_start, '-t', str(o.dur), '-i', o.bed]
    f.append(f'[{n}:a]volume={o.bed_vol},afade=t=out:st={o.dur-0.6}:d=0.6,apad[bed]'); labels.append('[bed]')
f.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:dropout_transition=0,atrim=0:{o.dur},alimiter=limit=0.95[a]')
args += ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', o.out]
subprocess.run(args, check=True)
