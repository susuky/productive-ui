import React from 'react';
import {AbsoluteFill, Composition, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion';

const scenes = [
  {image:'source-selection-phone.png',title:'Choose a book',subtitle:'An operated screen from 頁邊',height:844},
  {image:'source-form-phone.png',title:'Keep the whole request',subtitle:'The original name, contact, date and note',height:844},
  {image:'native-filled-phone.png',title:'Native components',subtitle:'The same content and the source palette',height:844},
  {image:'native-saved-phone.png',title:'Saved on this device',subtitle:'Edit, reopen and transfer the complete record',height:844},
];
const frames = 120;
function Scene({scene,index}:{scene:typeof scenes[number];index:number}) {
  const frame=useCurrentFrame();
  const opacity=interpolate(frame,[0,8,frames-8,frames-1],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const imageHeight=scene.height*648/390;
  const pan=interpolate(frame,[22,98],[0,Math.max(0,imageHeight-998)],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{opacity,color:'#263b30',fontFamily:'Arial, sans-serif'}}>
    <div style={{position:'absolute',left:36,top:42,right:36,display:'flex',justifyContent:'space-between',fontSize:17,letterSpacing:1}}>
      <span>PRODUCTIVE UI</span><span>{String(index+1).padStart(2,'0')} / 04</span>
    </div>
    <div style={{position:'absolute',left:36,top:98,right:36}}>
      <div style={{fontSize:40,lineHeight:1.12,fontWeight:600,letterSpacing:-1.2}}>{scene.title}</div>
      <div style={{fontSize:19,lineHeight:1.5,marginTop:12,color:'#62695b'}}>{scene.subtitle}</div>
    </div>
    <div style={{position:'absolute',left:36,top:236,width:648,height:998,overflow:'hidden',borderRadius:14,
      boxShadow:'0 8px 30px #263b3014',background:'#f4f0e6'}}>
      <Img src={staticFile(scene.image)} style={{width:648,height:imageHeight,transform:'translateY(-'+pan+'px)'}}/>
    </div>
  </AbsoluteFill>;
}
function Walkthrough() {
  return <AbsoluteFill style={{background:'#f4f0e6'}}>
    {scenes.map((scene,index)=><Sequence key={scene.image} from={index*frames} durationInFrames={frames}>
      <Scene scene={scene} index={index}/>
    </Sequence>)}
  </AbsoluteFill>;
}
const Root=()=> <Composition id="PickupWalkthrough" component={Walkthrough} durationInFrames={scenes.length*frames} fps={30} width={720} height={1280}/>;
registerRoot(Root);
