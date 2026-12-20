// shared helpers
const C = { navy:'#071a33', navy2:'#0b2547', cyan:'#2fe3ff', lime:'#c6ff3d', white:'#f4fbff', red:'#ff4d5e', yellow:'#ffd23f', ink:'#04101f' };
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const prog=(t,a,b)=>clamp((t-a)/(b-a));
const eOut=t=>1-Math.pow(1-t,3), eIn=t=>t*t*t, eIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const eBack=t=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src;});}
async function loadFonts(){
  const fs=[['Anek','assets/Anek.ttf',{weight:'100 900',stretch:'75% 100%'}],['Inter','assets/Inter.ttf',{weight:'100 900'}],['Noto','assets/NotoSansBengali.ttf',{weight:'100 900'}]];
  for(const [n,u,o] of fs){const f=new FontFace(n,`url(${u})`,o);await f.load();document.fonts.add(f);}
}
// seeded rand
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
