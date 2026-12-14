import React, {useEffect, useState} from "react";
import {createRoot} from "react-dom/client";
import {motion, MotionConfig, AnimatePresence, useReducedMotion} from "motion/react";
import {createScope, createTimeline, svg, animate} from "animejs";
import Konva from "konva";
import {animateTo} from "../../../skills/productive-ui/assets/production.mjs";

function MotionFixture() {
  const reduced = useReducedMotion();
  const [rows,setRows]=useState(["Alpha","Beta","Gamma"]);
  const [show,setShow]=useState(true);
  const [x,setX]=useState(0);
  useEffect(()=>{window.motionReady=true;},[]);
  return <section><h2>React lifecycle</h2>
    <button id="reverse" onClick={()=>setRows(r=>[...r].reverse())}>Reverse order</button>
    <button id="presence" onClick={()=>setShow(v=>!v)}>Toggle editor</button>
    <button id="translate" onClick={()=>setX(v=>v===0?160:0)}>Move markers</button>
    <output id="presence-state">{String(show)}</output><output id="reduced-hook">{String(reduced)}</output>
    <MotionConfig reducedMotion="user">
      <ol id="motion-list">{rows.map(row=><motion.li layout="position" key={row} transition={{duration:0.5}}>{row}</motion.li>)}</ol>
      <AnimatePresence initial={false}>{show&&<motion.div key="editor" id="presence-panel" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:0.6}}>
        <label>Working note <input defaultValue="Retain this note" /></label>
      </motion.div>}</AnimatePresence>
      <div className="track"><motion.div id="configured-x" className="marker" animate={{x}} transition={{duration:0.6,ease:"linear"}}>User</motion.div></div>
    </MotionConfig>
    <div className="track"><motion.div id="default-x" className="marker" animate={{x}} transition={{duration:0.6,ease:"linear"}}>Default</motion.div></div>
  </section>;
}
document.getElementById("react").innerHTML="";
const reactRoot=createRoot(document.getElementById("react"));
reactRoot.render(<MotionFixture/>);

const animeState={progress:0};
let timeline;
const animeRoot=document.getElementById("anime");
const scope=createScope({root:animeRoot,mediaQueries:{reduce:"(prefers-reduced-motion: reduce)"}}).add(self=>{
  animeRoot.dataset.reduce=String(self.matches.reduce);
  if(self.matches.reduce) {
    animeState.progress=100;
    document.getElementById("anime-box").style.transform="translateX(140px)";
  } else {
    timeline=createTimeline({autoplay:false,defaults:{duration:400,ease:"linear"}})
      .add(animeState,{progress:100},0)
      .add(svg.createDrawable("#draw-path"),{draw:["0 0","0 1"]},0)
      .add("#anime-box",{x:140,opacity:0.4},200);
  }
});
window.animeProbe={
  seek:t=>{timeline.seek(t);return {progress:animeState.progress,duration:timeline.duration,transform:document.getElementById("anime-box").style.transform,opacity:document.getElementById("anime-box").style.opacity,path:document.getElementById("draw-path").getAttribute("stroke-dasharray")};},
  revert:()=>{scope.revert();return {progress:animeState.progress,style:document.getElementById("anime-box").getAttribute("style"),pathStyle:document.getElementById("draw-path").getAttribute("style")};}
};

const stage=new Konva.Stage({container:"canvas",width:280,height:190});
const layer=new Konva.Layer();
stage.add(layer);
const disk=new Konva.Circle({id:"disk",x:50,y:60,radius:20,fill:"#147b75",draggable:true});
const block=new Konva.Rect({id:"block",x:40,y:40,width:65,height:60,fill:"#da7553"});
layer.add(disk,block);
let clicks=[];
disk.on("click tap",()=>clicks.push("disk"));
block.on("click tap",()=>clicks.push("block"));
layer.draw();
window.konvaProbe={
  hit:(x,y)=>stage.getIntersection({x,y})?.id()||null,
  lower:()=>{block.moveToBottom();layer.draw();},
  state:()=>({position:disk.position(),clicks:[...clicks],canvasCount:document.querySelectorAll("#canvas canvas").length}),
  roundtrip:()=>{
    const json=stage.toJSON();
    const holder=document.createElement("div");document.body.append(holder);
    const restored=Konva.Node.create(json,holder);
    restored.draw();
    const out={disk:restored.findOne("#disk").position(),top:restored.getIntersection({x:50,y:60})?.id()||null};
    restored.destroy();holder.remove();
    return out;
  },
  destroy:()=>{stage.destroy();return document.querySelectorAll("#canvas canvas").length;}
};
window.baselineProbe=()=>{
  const element=document.getElementById("baseline");
  const first=animateTo(element,{transform:"translateX(160px)"},{milliseconds:400});
  first.pause();first.currentTime=160;
  const before=new DOMMatrix(getComputedStyle(element).transform).m41;
  const second=animateTo(element,{transform:"translateX(40px)"},{milliseconds:400});
  second.pause();second.currentTime=0;
  const after=new DOMMatrix(getComputedStyle(element).transform).m41;
  return {before,after,endpoint:element.style.transform};
};
window.fixtureReady=true;
