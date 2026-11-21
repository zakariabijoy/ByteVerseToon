const fs=require('node:fs'),path=require('node:path');
const {bundle}=require('@remotion/bundler');
const {openBrowser,selectComposition,renderStill,renderMedia}=require('@remotion/renderer');
require('./loopback-only.cjs');
(async()=>{
 const output=path.resolve(process.argv[2]);fs.mkdirSync(output,{recursive:true});
 const outputLocation=path.join(output,'video-unmastered.mp4');
 if(fs.existsSync(outputLocation))throw Error('Existing delivery preserved; choose a fresh folder.');
 const serveUrl=await bundle({entryPoint:path.resolve('src/index.tsx'),outDir:path.resolve('out/final-v1-bundle'),enableCaching:false});
 const browser=await openBrowser('chrome');
 try{
  const composition=await selectComposition({serveUrl,id:'Episode06',puppeteerInstance:browser});
  const cover=await selectComposition({serveUrl,id:'Episode06Cover',puppeteerInstance:browser});
  await renderStill({serveUrl,composition:cover,puppeteerInstance:browser,output:path.join(output,'cover.png'),imageFormat:'png',overwrite:false});
  let last=-1;
  await renderMedia({serveUrl,composition,puppeteerInstance:browser,outputLocation,scale:1,muted:true,codec:'h264',pixelFormat:'yuv420p',crf:18,x264Preset:'veryfast',concurrency:6,imageFormat:'jpeg',jpegQuality:94,overwrite:false,onProgress:p=>{let k=Math.floor(p.progress*20);if(k!==last){last=k;console.log('Final',k*5+'%',p.renderedFrames);}}});
  fs.writeFileSync(path.join(output,'render-metadata.json'),JSON.stringify({composition:'Episode06',dimensions:[1080,1920],frames:3166,fps:30,reviewOnly:false,approvedReview:'review-v1',pictureOnly:true},null,2));
 }finally{await browser.close({silent:true}).catch(()=>{});}
})().catch(e=>{console.error(e);process.exitCode=1;});
