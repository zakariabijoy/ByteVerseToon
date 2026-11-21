"""Create the approved full-resolution delivery; copy the accepted AAC mix."""
import hashlib,json,shutil,subprocess,sys
from pathlib import Path
ffmpeg,ffprobe,folder,review=sys.argv[1:5];dest=Path(folder);review=Path(review)
target=dest/'Episode_06_Final.mp4'
if target.exists():raise SystemExit('Preserving existing final delivery.')
def run(cmd):
 r=subprocess.run(cmd,capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr)
 return r
source=dest/'video-unmastered.mp4';accepted=review/'preview-safe.mp4'
run([ffmpeg,'-hide_banner','-v','error','-n','-i',str(source),'-i',str(accepted),'-map','0:v:0','-map','1:a:0','-vf','scale=in_range=auto:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-r','30','-fps_mode','cfr','-video_track_timescale','15360','-color_range','tv','-c:a','copy','-movflags','+faststart',str(target)])
def audio_hash(p):return run([ffmpeg,'-v','error','-i',str(p),'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-']).stdout.strip()
assert audio_hash(target)==audio_hash(accepted)
probe=json.loads(run([ffprobe,'-v','error','-show_streams','-show_format','-of','json',str(target)]).stdout)
v=next(s for s in probe['streams'] if s['codec_type']=='video');a=next(s for s in probe['streams'] if s['codec_type']=='audio')
assert (v['width'],v['height'],int(v['nb_frames']))==(1080,1920,3166)
assert v['avg_frame_rate']=='30/1' and v['pix_fmt']=='yuv420p' and v['color_range']=='tv' and v['codec_name']=='h264'
assert a['codec_name']=='aac' and a['channels']==2 and int(a['sample_rate'])==48000
assert abs(float(probe['format']['duration'])-3166/30)<.05
r=run([ffmpeg,'-v','error','-xerror','-i',str(target),'-f','null','-']);assert not r.stderr.strip()
frames=[20,580,1190,2050,2730,3130]
selection='+'.join(f'eq(n\\,{f})' for f in frames)
run([ffmpeg,'-v','error','-n','-i',str(target),'-vf',f'select={selection},scale=360:640','-fps_mode','vfr','-frames:v',str(len(frames)),str(dest/'delivery-mobile-%02d.png')])
for name in ['captions.bn.srt','recorded-script.bn.txt','audio-mastering.json']:
 shutil.copy2(review/name,dest/name)
report={'version':1,'status':'final_delivery_verified','approvedOn':'2026-11-22','approvalMessage':'publish to youtube, facebook, instagram and clean','file':target.name,'dimensions':[1080,1920],'fps':30,'frames':3166,'duration':float(probe['format']['duration']),'fullDecode':'passed','audioPacketStreamIdenticalToApprovedReview':True,'audioHash':audio_hash(target),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'fullSubjectiveListening':'pending_not_inferred_from_playback','publication':'authorized_youtube_facebook_instagram_2026-11-22','decodedFrames':frames}
(dest/'verification.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report))
