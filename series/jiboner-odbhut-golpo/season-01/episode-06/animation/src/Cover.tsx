import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SceneBackground,Branding} from './Visuals';
import {Puppet} from './Puppet';
import {Phone} from './Calls';
export const Cover=()=> <AbsoluteFill style={{background:'#172b45',fontFamily:'Nirmala UI',overflow:'hidden'}}>
 <SceneBackground place="bus"/>
 <Puppet who="rafi" pose={2} x={-110} y={1520} w={780} absolute={2000} gesture={0}/>
 <Puppet who="mother" pose={2} x={490} y={1520} w={750} absolute={2000} gesture={0} flip/>
 <AbsoluteFill style={{background:'linear-gradient(#172b4510 45%,transparent 60%,#172b45ee 92%)'}}/>
 <div style={{position:'absolute',left:70,right:110,top:230,textAlign:'center',fontSize:106,fontWeight:900,lineHeight:1.23,color:'#172b45',padding:'22px 10px',background:'#ffd16c',borderRadius:12,boxShadow:'0 10px 0 #172b45'}}>মায়ের ৩টা<br/>মিসড কল</div>
 <Phone mode="missed" x={355} y={1170} w={330}/>
 <div style={{position:'absolute',bottom:215,left:65,right:110,color:'#fff5df',textAlign:'center',fontWeight:900,fontSize:64,textShadow:'0 4px 8px #172b45'}}>মা এসেছিল…</div>
 <Branding/>
</AbsoluteFill>;
