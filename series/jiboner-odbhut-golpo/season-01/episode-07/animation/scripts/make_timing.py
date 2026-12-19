"""Word and caption timing: measured line intervals, sentence breaks snapped to
pauses in the recording, proportional words. Not verified word or phoneme sync."""
import json
from pathlib import Path
BASE=Path(__file__).resolve().parents[1]
refs=json.loads((BASE.parent/'reference-segments.json').read_text(encoding='utf-8'))
env=json.loads((BASE/'src/voice-envelope.json').read_text())
def save(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=1)+'\n',encoding='utf-8',newline='\n')
pauses=[];s=None
for i,v in enumerate(env+[1]):
    if v<.03 and s is None:s=i
    if v>=.03 and s is not None:
        if i-s>=4:pauses.append((s/30,i/30))
        s=None
END='।?!'
size=lambda x:sum(max(2,len(w)) for w in x)
words=[];cues=[];pages=[]
for r in refs:
    sents=[[]]
    for tok in r['text'].split():
        sents[-1].append(tok)
        if tok[-1] in END+',':sents.append([])
    sents=[x for x in sents if x]
    total=sum(map(size,sents));cur=r['start'];spans=[];acc=0
    for k,x in enumerate(sents):
        acc+=size(x)
        if k==len(sents)-1:spans.append((cur,r['end']));break
        guess=r['start']+(r['end']-r['start'])*acc/total
        near=[p for p in pauses if p[0]>cur+.2 and p[1]<r['end']-.1 and abs(sum(p)/2-guess)<.9]
        p=min(near,key=lambda p:abs(sum(p)/2-guess)-.5*(p[1]-p[0])) if near else (guess,guess)
        spans.append((cur,p[0]));cur=p[1]
    ws=[]
    for x,(a,b) in zip(sents,spans):
        c=a
        for w in x:
            e=c+(b-a)*max(2,len(w))/size(x)
            ws.append(dict(text=w,start=round(c,3),end=round(e,3),who=r['who'],segment=r['id']));c=e
    words+=ws
    if r['who'] not in('narrator','message'):cues.append({k:r[k] for k in('who','start','end','text')})
    g=[]
    def emit():
        if g:pages.append(dict(who=r['who'],start=g[0]['start'],end=g[-1]['end'],words=g.copy()))
        g.clear()
    for w in ws:
        if g and (len(g)>=4 or len(' '.join(x['text'] for x in g+[w]))>26):emit()
        g.append(w)
        if w['text'][-1] in END:emit()
    emit()
# No lone final words: pull one word over from the previous page of the same sentence.
for a,b in zip(pages,pages[1:]):
    if len(b['words'])==1 and len(a['words'])>2 and a['words'][-1]['text'][-1] not in END and a['words'][0]['segment']==b['words'][0]['segment']:
        b['words'].insert(0,a['words'].pop());a['end']=a['words'][-1]['end'];b['start']=b['words'][0]['start']
for i,p in enumerate(pages):
    p['end']=round(min(p['end']+.25,pages[i+1]['start'] if i+1<len(pages) else 118.4),3)
save(BASE/'src/dialogue-timing.json',dict(words=words,cues=cues,method='line intervals from silence and local ASR; proportional words'))
save(BASE/'src/caption-pages.json',pages)
save(BASE/'src/episode-config.json',dict(episode=7,title='সত্যি বলার শাস্তি',frames=3618,fps=30,narrationSeconds=118.32,narrationUnchanged=True))
def ts(t):
    m=round(t*1000);return f'{m//3600000:02d}:{m//60000%60:02d}:{m//1000%60:02d},{m%1000:03d}'
(BASE.parent/'captions.bn.srt').write_text('\n\n'.join(f"{i+1}\n{ts(p['start'])} --> {ts(p['end'])}\n{' '.join(w['text'] for w in p['words'])}" for i,p in enumerate(pages))+'\n',encoding='utf-8')
print(len(pages),'pages',len(pauses),'pauses')
