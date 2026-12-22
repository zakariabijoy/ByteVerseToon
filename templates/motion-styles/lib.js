// Shared helpers for all motion-style pages. Every page exposes render(t) and window.FILM.
const C={navy:'#071a33',navy2:'#0b2547',cyan:'#2fe3ff',lime:'#c6ff3d',white:'#f4fbff',red:'#ff4d5e',yellow:'#ffd23f',orange:'#ff8a3d',ink:'#04101f',dim:'#8fa9c4'};
let cv,ctx,W,H;
function initFilm(w,h,dur){cv=document.querySelector('canvas');cv.width=W=w;cv.height=H=h;ctx=cv.getContext('2d',{willReadFrequently:true});window.FILM={W:w,H:h,dur};}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,prog=(t,a,b)=>clamp((t-a)/(b-a));
const eOut=t=>1-Math.pow(1-t,3),eIn=t=>t*t*t,eIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,eBack=t=>{const c=1.9,d=c+1;return 1+d*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const eSpring=t=>t<=0?0:t>=1?1:1-Math.exp(-6.5*t)*Math.cos(11*t);
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return '#'+a.map((v,i)=>Math.round(lerp(v,b[i],clamp(t))).toString(16).padStart(2,'0')).join('')};
const rgba=(h,a)=>`rgba(${hex(h).join()},${a})`;
function rr(x,y,w,h,r,c=ctx){c.beginPath();c.roundRect(x,y,w,h,r)}
function at(x,y,s,r,f,a=1){ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,s);ctx.globalAlpha*=a;f();ctx.restore()}
function txt(s,x,y,size,color=C.white,weight=700,align='center',font='Anek'){ctx.font=`${weight} ${size}px ${font},Noto`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=color;ctx.fillText(s,x,y)}
function tw(s,size,weight=700,font='Anek'){ctx.font=`${weight} ${size}px ${font},Noto`;return ctx.measureText(s).width}
const glowC={};
function glow(x,y,r,color,a=1){const k=color;let g=glowC[k];if(!g){g=glowC[k]=document.createElement('canvas');g.width=g.height=128;const c=g.getContext('2d'),q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,rgba(color,1));q.addColorStop(.35,rgba(color,.42));q.addColorStop(1,rgba(color,0));c.fillStyle=q;c.fillRect(0,0,128,128)}
 ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';ctx.drawImage(g,x-r,y-r,2*r,2*r);ctx.restore()}
let bgC;
function bg(dx=0,dy=0){if(!bgC){const m=160;bgC=document.createElement('canvas');bgC.width=W+2*m;bgC.height=H+2*m;const c=bgC.getContext('2d'),w=bgC.width,h=bgC.height;let g=c.createRadialGradient(w/2,h*.45,60,w/2,h*.45,w*.62);g.addColorStop(0,'#12396b');g.addColorStop(.55,'#0a2246');g.addColorStop(1,'#050f22');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='rgba(47,227,255,.065)';c.lineWidth=1.5;for(let x=20;x<w;x+=80){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=20;y<h;y+=80){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}}
 ctx.drawImage(bgC,-160+clamp(dx,-150,150),-160+clamp(dy,-150,150))}
// words timed in 1/6 s steps, read from the approved Fast Charging edit
function cues(str,fps=6){return str.split('|').map(g=>g.trim().split(/\s+/).map(w=>{const [s,f]=w.split('@');return{s,t:+f/fps}}))}
function caption(t,G,end,y=978,size=50){let gi=-1;G.forEach((g,i)=>{if(t>=g[0].t)gi=i});if(gi<0||t>end)return;const g=G[gi],sp=size*.27,ws=g.map(w=>tw(w.s,size,650)),tot=ws.reduce((a,b)=>a+b,0)+sp*(g.length-1),pad=34,h=size*1.72;
 ctx.fillStyle='rgba(4,16,31,.95)';rr(W/2-tot/2-pad,y-h/2,tot+2*pad,h,24);ctx.fill();ctx.strokeStyle='rgba(47,227,255,.45)';ctx.lineWidth=2;ctx.stroke();
 let x=W/2-tot/2,ai=0;g.forEach((w,i)=>{if(t>=w.t)ai=i});g.forEach((w,i)=>{const on=i===ai,p=on?eBack(prog(t,w.t-.01,w.t+.16)):1;if(on){ctx.fillStyle=C.lime;const s=lerp(.8,1,p),bw=(ws[i]+20)*s,bh=size*1.3*s;rr(x+ws[i]/2-bw/2,y-bh/2,bw,bh,12);ctx.fill()}txt(w.s,x+ws[i]/2,y+size*.31,size,on?C.ink:i<ai?C.white:'rgba(244,251,255,.5)',650);x+=ws[i]+sp})}
async function loadFonts(){for(const [n,u,o] of [['Anek','assets/Anek.ttf',{weight:'100 900',stretch:'75% 125%'}],['Inter','assets/Inter.ttf',{weight:'100 900'}],['Noto','assets/NotoSansBengali.ttf',{weight:'100 900'}]]){const f=new FontFace(n,`url(${u})`,o);await f.load().catch(()=>{throw new Error('Missing font '+u)});document.fonts.add(f)}}
const loadImg=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
function face(x,y,s,mood='happy',blink=0,col=C.white){at(x,y,s,0,()=>{ctx.fillStyle=ctx.strokeStyle=col;ctx.lineWidth=8;ctx.lineCap='round';for(const k of[-1,1]){if(mood==='joy'){ctx.beginPath();ctx.arc(k*34,2,14,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}else{ctx.beginPath();ctx.ellipse(k*34,-4,10,13*(1-blink*.9),0,0,7);ctx.fill()}}
 ctx.beginPath();if(mood==='talk'){ctx.ellipse(0,32,12,15,0,0,7);ctx.fill()}else if(mood==='sad'){ctx.arc(0,48,20,Math.PI*1.15,Math.PI*1.85);ctx.stroke()}else{ctx.arc(0,18,22,Math.PI*.15,Math.PI*.85);ctx.stroke()}})}
const bolt=(x,y,s,col)=>at(x,y,s,0,()=>{ctx.fillStyle=col;ctx.beginPath();[[10,-50],[-30,8],[-4,8],[-12,50],[30,-12],[3,-12]].forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill()});
function charger(x,y,s,o={}){at(x,y,s,0,()=>{ctx.fillStyle='#93a9bf';for(const k of[-1,1]){rr(-226,k*62-17,70,34,8);ctx.fill()}ctx.fillStyle='rgba(0,0,0,.32)';rr(-155,-138,320,312,54);ctx.fill();const g=ctx.createLinearGradient(-160,-150,160,150);g.addColorStop(0,'#fff');g.addColorStop(1,'#b9cee2');ctx.fillStyle=g;rr(-160,-155,320,310,54);ctx.fill();ctx.strokeStyle=C.cyan;ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#29405e';rr(152,-34,26,68,8);ctx.fill();txt('১২০W',0,-50,92,C.ink,800);if(o.mood)face(0,52,1.05,o.mood,o.blink||0,C.ink);else bolt(0,62,1,'#2a7bff')})}
function phoneBody(x,y,w,h,edge=C.cyan){ctx.fillStyle='rgba(0,0,0,.35)';rr(x-w/2+8,y-h/2+16,w,h,w*.15);ctx.fill();const g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#8ba4bd');g.addColorStop(.12,'#33496a');g.addColorStop(.88,'#33496a');g.addColorStop(1,'#8ba4bd');ctx.fillStyle=g;rr(x-w/2,y-h/2,w,h,w*.15);ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=w*.01;ctx.stroke();const s=ctx.createLinearGradient(0,y-h/2,0,y+h/2);s.addColorStop(0,'#123055');s.addColorStop(1,'#081629');ctx.fillStyle=s;rr(x-w*.455,y-h/2+w*.045,w*.91,h-w*.09,w*.115);ctx.fill();ctx.fillStyle='#02070f';rr(x-w*.13,y-h/2+w*.085,w*.26,w*.06,w*.03);ctx.fill()}
