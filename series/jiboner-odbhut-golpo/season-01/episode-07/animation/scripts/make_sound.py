"""Original synthesized score and effects for Episode 07. Narration untouched."""
import json,wave
from pathlib import Path
import numpy as np
BASE=Path(__file__).resolve().parents[1];R=48000;D=3618/30;N=round(D*R)
T=np.arange(N)/R;bed=np.zeros((N,2));fx=np.zeros((N,2));rng=np.random.default_rng(7122026);log=[]
def X(s):return np.arange(round(s*R))/R
def add(tr,at,v,pan=0.):
    i=round(at*R);v=v[:max(0,N-i)]
    tr[i:i+len(v)]+=v[:,None]*np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])
def cue(at,k):log.append(dict(at=round(float(at),2),type=k))
def pluck(at,hz,amp=.06,s=2.6):
    x=X(s);add(bed,at,sum(np.sin(2*np.pi*hz*k*x)/k**2.4 for k in range(1,6))*np.exp(-x*2)*(1-np.exp(-x/.006))*amp,-.25 if int(at*3)%2 else .25)
def pad(a,b,hzs,amp=.022):
    x=X(b-a);e=np.minimum(1,x/1.2)*np.minimum(1,(b-a-x)/1.2)
    add(bed,a,sum(np.sin(2*np.pi*h*x+np.sin(x*1.3+i)*.25)+.4*np.sin(4*np.pi*h*x) for i,h in enumerate(hzs))*e*amp)
def hit(at,amp=.2):
    x=X(.9);add(fx,at,np.sin(2*np.pi*(46*x+2.4*(1-np.exp(-x*16))))*np.exp(-x*6.5)*amp);cue(at,'impact')
def rise(at,s=1.1,amp=.10):
    x=X(s);add(fx,at,np.convolve(rng.normal(size=len(x)),np.ones(13)/13,'same')*(x/s)**2.4*amp*1.6);cue(at,'riser')
def ping(at,amp=.06,hz=(880,1320),pan=0.):
    x=X(.4)
    for j,h in enumerate(hz):add(fx,at+j*.08,np.sin(2*np.pi*h*x)*np.exp(-x*13)*amp,pan)
    cue(at,'message')
def tap(at,amp=.08,hz=800,dec=70):
    x=X(.16);add(fx,at,(rng.normal(size=len(x))*.5+np.sin(2*np.pi*hz*x)*.5)*np.exp(-x*dec)*amp)
def tick(at,amp=.09):tap(at,amp,2300,150);cue(at,'clock_tick')
def heart(at,amp=.16):
    for d,g in((0,1),(.2,.7)):
        x=X(.25);add(fx,at+d,np.sin(2*np.pi*54*x)*np.exp(-x*17)*amp*g)
    cue(at,'heartbeat')
def moo(at,s=1.15,amp=.15):
    x=X(s);f=112+36*np.sin(np.pi*np.minimum(1,x/s*1.15))-18*(x/s);ph=2*np.pi*np.cumsum(f)/R
    v=sum(np.sin(ph*k)*np.exp(-((k*f-420)/330)**2) for k in range(1,12));add(fx,at,v/3*np.sin(np.pi*x/s)**.6*amp);cue(at,'cow')
# Score: suspense, comedy, tension, warmth.
pad(0,10.6,[110,130.8,164.8]);pad(27.6,42.4,[98,116.5,146.8]);pad(42.4,47.9,[110,164.8,196],.018)
for i,a in enumerate(np.arange(4,10,1.5)):pluck(a,[220,261.6,246.9,207.7][i%4],.05)
for i,a in enumerate(np.arange(15.6,22.3,.32)):pluck(a,[261.6,392,329.6,392,293.7,440,349.2,440][i%8]/(1 if i%2 else 2),.055,.7)
for i,a in enumerate(np.arange(36.9,42.2,1.3)):pluck(a,[196,233.1,220,174.6][i%4],.05)
pad(48,53.7,[92.5,98],.026);pad(58.2,64.6,[82.4,87.3,123.5],.026)
pad(69,71.9,[130.8,164.8,196],.026)
for i,a in enumerate(np.arange(74.4,90,1.9)):pluck(a,[220,174.6,196,164.8][i%4],.055)
pad(91,97.4,[110,164.8,220],.02);pad(97.4,106,[130.8,164.8,196,261.6],.022)
for i,a in enumerate(np.arange(97.8,102.8,.8)):pluck(a,[261.6,329.6,392,523.3][i%4],.06)
for i,a in enumerate(np.arange(103.2,117.9,.62)):pluck(a,[196,293.7,246.9,392,220,329.6][i%6],.048,1.1)
for j,h in enumerate((261.6,329.6,392,523.3)):pluck(118.7+j*.06,h,.08,1.8)
gain=np.ones(N)
for a,b in((25.4,27.6),(32.2,34),(53.7,58.1),(64.6,67.1),(71.9,74.2),(80.6,83.2),(115.8,118.5)):gain[(T>=a)&(T<b)]=.1
k=4801;c=np.cumsum(np.pad(gain,(k//2+1,k//2),'edge'));gain=(c[k:]-c[:-k])/k
bed*=(gain*np.minimum(1,(D-T)/.6))[:,None]
hit(.05,.16);hit(3.6,.14);tap(7.6,.07,500);rise(8.4,1.05);hit(9.45,.2)
tap(12.3,.12);cue(12.3,'send')
for i in range(26):ping(12.55+i*.1,.012+.0008*i,(700+37*(i*7%11),1050+50*(i*5%9)),rng.uniform(-.7,.7))
ping(15.6,.09,(784,1047,1319));hit(18.75,.1)
for a in(23.0,24.2,25.5):ping(a,.06)
hit(32.35,.12);rise(46,.5);hit(46.55,.13)
for a in np.arange(47.9,49.6,.5):tick(a)
hit(50.75,.14);rise(52.9,.8);hit(56.55,.12)
for a in np.arange(58.15,59.7,.5):tick(a,.12)
for a in np.arange(60,64.4,.82):heart(a)
tap(60.55,.09,300,25);cue(60.55,'door');tap(65.55,.13,1500,60);cue(65.55,'glasses_on_desk')
hit(72.5,.24);rise(79.9,.9);hit(80.9,.15)
for i in range(34):tap(92.5+i*.094,.028,1100+rng.uniform(-200,200),120)
cue(92.5,'typing');ping(95.9,.1,(659,988));tap(101.2,.2,420,45);cue(101.2,'mug_on_desk')
for a in(108.55,109.4):
    x=X(.3);add(fx,a,rng.normal(size=len(x))*np.sin(np.pi*x/.3)**2*.05);cue(a,'banknote')
moo(118.75)
amb=np.convolve(rng.normal(size=N),np.ones(31)/31,'same')*.012;amb[T<102.85]=0;fx+=amb[:,None]
env=np.asarray(json.loads((BASE/'src/voice-envelope.json').read_text()),float)
duck=np.interp(T,np.arange(len(env))/30,1-.45*np.minimum(1,env*1.5),right=1)
for name,a in(('score.wav',bed*1.25),('effects.wav',fx)):
    a=np.tanh(a*duck[:,None])
    with wave.open(str(BASE/'public'/name),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((a*32767).astype('<i2').tobytes())
    print(name,'peak',round(float(abs(a).max()),3))
(BASE.parent/'sound-cues.json').write_text(json.dumps(dict(origin='original_local_synthesis',cues=sorted(log,key=lambda c:c['at']),fullListeningReview='pending',voiceEdits='none'),indent=1),encoding='utf-8')
