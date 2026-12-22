"""Sound for one motion-style page: effects synthesized here, a quiet pad, and an optional narration slice.

python sound.py <style> [--voice narration.mp3] [--out work/<style>.wav]
<style> is a page name without .html, e.g. 2-flow-diagram. Needs numpy and ffmpeg.
Each E_ entry is (narration start s, narration length s, total s, [(time, sound, gain), ...]). The cue times belong to the
sample pages: write a new entry from the measured narration for every episode scene.
"""
import argparse, os
import numpy as np, subprocess, wave
SR=48000; rng=np.random.default_rng(3)
def voice(V,ss,d):
    r=subprocess.run(['ffmpeg','-loglevel','error','-ss',str(ss),'-t',str(d),'-i',V,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(r,np.float32).copy(); n=int(.03*SR); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); return x
T=lambda d:np.arange(int(d*SR))/SR
def lp(x,fc): # FFT low-pass / band shaping
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(F/(1+(f/fc)**4),len(x))
def hp(x,fc): return x-lp(x,fc)
def pop(f=420): t=T(.16); return np.sin(2*np.pi*np.cumsum(f*(1+1.3*np.exp(-t*45)))/SR)*np.exp(-t*30)*.8
def tick(): t=T(.05); return hp(rng.standard_normal(len(t)),2500)*np.exp(-t*160)*.5+np.sin(2*np.pi*1900*t)*np.exp(-t*120)*.3
def whoosh(d=.55,up=True):
    t=T(d); n=rng.standard_normal(len(t)); a=lp(hp(n,300),1200); b=lp(hp(n,1200),5200); k=t/d; k=k if up else 1-k
    return (a*(1-k)+b*k*.8)*np.sin(np.pi*t/d)**2*.9
def boom(): t=T(.75); return np.sin(2*np.pi*np.cumsum(44+95*np.exp(-t*26))/SR)*np.exp(-t*6)*1.1+lp(rng.standard_normal(len(t)),900)*np.exp(-t*38)*.8
def ding(f=880): t=T(1.0); return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,a,k in((1,.5,5),(2.01,.22,8),(3.02,.1,12)))
def zap(): t=T(.35); return np.sign(np.sin(2*np.pi*np.cumsum(180+900*t/.35)/SR))*np.exp(-t*7)*.12+hp(rng.standard_normal(len(t)),3000)*np.exp(-t*14)*.16
def scrib(d): t=T(d); return lp(hp(rng.standard_normal(len(t)),1500),5000)*(.35+.65*np.abs(np.sin(2*np.pi*5.5*t+np.sin(t*9))))*np.minimum(1,np.minimum(t,d-t)*25)*.22
def water(d,f=1300): t=T(d); return lp(hp(rng.standard_normal(len(t)),350),f)*np.minimum(1,np.minimum(t*8,(d-t)*3))*(.8+.2*np.sin(2*np.pi*3.1*t))*.3
def engine(d): t=T(d); return lp(np.sign(np.sin(2*np.pi*np.cumsum(62+16*np.sin(np.pi*t/d))/SR)),330)*np.minimum(1,np.minimum(t*3,(d-t)*2.5))*.3
def riser(d): t=T(d); k=t/d; return (np.sin(2*np.pi*np.cumsum(120+520*k*k)/SR)*.25+hp(rng.standard_normal(len(t)),1500)*.18)*k**2*np.minimum(1,(d-t)*30)
CH=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]]
def pad(d):
    o=np.zeros(int(d*SR))
    for i in range(int(d/2.4)+1):
        t=T(2.9); c=CH[i%4]; s=sum(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*1.003*t)+.25*np.sin(4*np.pi*f*t) for f in c)*np.minimum(1,np.minimum(t*2,(2.9-t)*2)); a=int(i*2.4*SR); m=min(len(s),len(o)-a)
        if m>0:o[a:a+m]+=s[:m]
        for j in range(8):
            a=int((i*2.4+j*.3)*SR); u=T(.3); p=np.sin(2*np.pi*c[(j*2)%3]*2*u)*np.exp(-u*13)*1.6; m=min(len(p),len(o)-a)
            if m>0:o[a:a+m]+=p[:m]
    n=int(.8*SR); o[-n:]*=np.linspace(1,0,n); return o*.016
pops=lambda a,n,s=.95,f=430,g=.25:[(a+i*s,pop(f+25*i),g) for i in range(n)]
E_={
'1-kinetic-text':(0,7.1,8.4,[(0,whoosh(.7),.4),(.72,pop(300),.5),(1.18,boom(),.7),(1.2,zap(),.8),(2.2,whoosh(.3),.4),(2.6,whoosh(.3),.35),(3.0,pop(),.4),(3.4,ding(660),.3),(4.48,boom(),.35),(5.3,tick(),.6),(5.35,whoosh(.8,False),.4),(6.08,boom(),1.0),(6.5,boom(),.7),(6.78,zap(),.7)]),
'2-flow-diagram':(81.5,7.78,9.4,[(0,pop(330),.4),(.15,pop(420),.4),(.55,whoosh(.6),.25),(1.45,whoosh(1.1),.4),(2.55,ding(740),.25),(3.55,pop(500),.45),(4.2,whoosh(1.0),.4),(5.2,ding(880),.25),(5.45,riser(.6)[::-1],.4),(6.1,zap(),.6),(6.65,boom(),.25),(7.2,pop(360),.5),(7.5,ding(1047),.4)]),
'3-hand-drawn':(66.2,7.8,9.4,[(.05,scrib(1.15),1),(1.2,scrib(.75),1),(1.8,water(6.9,1500),.28),(2.0,scrib(.7),.9),(3.55,scrib(1.2),1),(4.5,water(1.6,1000),.8),(4.85,scrib(.6),.8),(5.75,scrib(1.3),1),(6.6,ding(880),.25),(7.0,scrib(.55),1),(7.65,scrib(.3),1)]),
'4-exploded-3d':(14.2,7.75,9.4,[(1.35,riser(.6),.5),(1.75,whoosh(1.0),.7),(2.95,boom(),.35)]+[(2.75+.2*i,pop(380+45*i),.35) for i in range(6)]+[(5.25,whoosh(1.1),.7),(6.35,boom(),.6),(6.8,ding(587),.4)]),
'5-shape-morph':(140.7,11.5,12.6,[x for a,f in((1.08,300),(2.62,420),(6.75,480),(8.25,350),(9.9,560),(11.35,260)) for x in((a-.05,whoosh(.5),.5),(a+.38,pop(f),.55))]+[(1.45,boom(),.45),(3.1,zap(),.4),(7.4,tick(),.7),(7.7,tick(),.7),(8.0,tick(),.6),(11.7,boom(),.7)]),
'6-camera-journey':(89.32,11.1,12.6,[(.7,riser(1.0),.4),(.95,whoosh(1.3),.8),(1.75,engine(1.6),.6),(3.25,whoosh(.4,False),.25),(4.4,whoosh(.7),.35),(5.3,pop(500),.4),(6.45,whoosh(.8),.35),(6.6,tick(),.7)]+[(7.55+.115*i+.62+.25,pop(400+22*i),.22) for i in range(16)]+[(10.25,whoosh(1.2,False),.8),(11.5,ding(880),.4),(11.6,boom(),.3)]),
# classy pages: louder music and effects, made to play without narration
'classy-system-design':(0,17,17,[(.35,whoosh(.7),.3),(1.4,tick(),.7),(1.55,ding(880),.35),(2.3,whoosh(1.3),.5)]+pops(3.3,4)+pops(4.5,3,f=520)+[(7.2,boom(),.8),(7.2,zap(),.8),(8.1,pop(330),.5),(9.2,whoosh(.6),.35),(9.8,riser(.7),.4),(10.45,ding(988),.4)]+pops(11.0,5,f=560)+[(12.6,whoosh(.6),.25)]+pops(13.0,3,f=620)+[(14.6,ding(1175),.25)]),
'classy-premium':(0,19,19,[(0,water(6.5,700),.7),(.6,whoosh(1),.25),(4.6,whoosh(1.6),.5),(6.2,riser(1.5),.35),(7.6,ding(740),.3),(7.7,pop(400),.25),(7.9,pop(460),.25),(8.4,whoosh(.9,False),.35),(9.1,whoosh(1.4),.4),(10.4,whoosh(1.5),.45)]+[(11.9+.25*i,pop(380+50*i),.3) for i in range(5)]+[(14.6,riser(1.6),.6),(16.1,boom(),.7),(16.3,ding(587),.35),(16.6,ding(880),.25)]),
'classy-short':(0,16,16,[(.2,whoosh(.3),.4),(.35,boom(),.5),(1.75,pop(360),.5),(2.3,pop(460),.5),(3.4,whoosh(1.1),.5),(4.7,riser(1.2),.4),(5.3,pop(500),.4),(5.9,ding(880),.3),(7.7,whoosh(1.1),.5),(8.9,pop(420),.5),(10.05,pop(480),.4),(10.5,ding(988),.4),(10.5,zap(),.35),(11.5,whoosh(.9,False),.45),(12.4,whoosh(.4),.3),(12.8,boom(),.45),(14.0,whoosh(.5),.4),(14.6,tick(),.8),(14.7,ding(1047),.4)])}
p=argparse.ArgumentParser(); p.add_argument('style',choices=list(E_)); p.add_argument('--voice'); p.add_argument('--out')
o=p.parse_args(); n=o.style; ss,vd,d,ev=E_[n]; solo=n.startswith('classy') and not o.voice; out=o.out or f'work/{n}.wav'; os.makedirs(os.path.dirname(out) or '.',exist_ok=True)
N=int(d*SR); m=pad(d+1 if solo else d)[:N]*(2.6 if solo else 1); m=np.pad(m,(0,N-len(m))); vv=np.zeros(N); fx=np.zeros(N)
if o.voice:
    v=voice(o.voice,ss,vd); v*=.115/np.sqrt(np.mean(v[np.abs(v)>.02]**2)); a=int((.12 if n[0]=='6' else 0)*SR); L=min(len(v),N-a); vv[a:a+L]=v[:L]
for t,s,g in ev:
    a=int(t*SR); L=min(len(s),N-a)
    if L>0: fx[a:a+L]+=s[:L]*g*(.5 if solo else .34)
x=vv+fx+m; x=np.tanh(x*1.3)/1.15; f=int(.25*SR); x[-f:]*=np.linspace(1,0,f)
if solo: x[-SR:]*=np.linspace(1,0,SR); x[:SR//4]*=np.linspace(0,1,SR//4)
w=wave.open(out,'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32000).astype(np.int16).tobytes()); w.close()
print(out,'peak',round(float(np.abs(x).max()),2))
if o.voice:
    on=np.abs(vv)>.02; print('voice/fx rms dB',round(20*np.log10(np.sqrt((vv[on]**2).mean())/np.sqrt((fx[on]**2).mean()+1e-9)),1))
