'use strict';

// All distances and corrections use A4 millimetres, including at phone scale.
const epsilon = 1e-7;
const dot = ([x,y],[u,v]) => x*u+y*v;
const difference = ([x,y],[u,v]) => [x-u,y-v];
const extents = (box,axis) => {
  const values = box.corners.map(point=>dot(point,axis));
  return [Math.min(...values),Math.max(...values)];
};

function margins(box) {
  const [l,r] = extents(box,[1,0]);
  const [t,b] = extents(box,[0,1]);
  return {left:l-5,right:205-r,top:t-5,bottom:292-b};
}

function inspect(boxes) {
  const details = boxes.map(box=>({
    outside: Object.entries(margins(box)).filter(([,d])=>d < -epsilon),
    overlaps:[]
  }));
  boxes.forEach((box,i)=>{
    for(let j=0; j<i; j++) if(intersects(box,boxes[j])){
      details[i].overlaps.push(j);
      details[j].overlaps.push(i);
    }
  });
  return details;
}

// For two disjoint rectangles a shortest segment joins a vertex to an
// edge. Average equal solutions to place the marker between parallel sides.
function clearance(box,other) {
  let distance=Infinity, pairs=[];
  for(const reverse of [false,true]) {
    const [a,b] = reverse ? [other,box] : [box,other];
    for(const p of a.corners) {
      const delta=difference(p,b.corners[0]);
      const u=Math.max(0,Math.min(dot(delta,b.axes[0]),dot(difference(b.corners[2],b.corners[0]),b.axes[0])));
      const v=Math.max(0,Math.min(dot(delta,b.axes[1]),dot(difference(b.corners[1],b.corners[0]),b.axes[1])));
      const q=b.corners[0].map((x,i)=>x+u*b.axes[0][i]+v*b.axes[1][i]);
      const d=Math.hypot(...difference(p,q));
      if(d<distance-epsilon){ distance=d; pairs=[]; }
      if(Math.abs(d-distance)<=epsilon) pairs.push(reverse?[q,p]:[p,q]);
    }
  }
  const mean=end=>[0,1].map(i=>pairs.reduce((n,p)=>n+p[end][i],0)/pairs.length);
  return {distance,from:mean(0),to:mean(1)};
}

function closest(boxes,index) {
  let best=null;
  boxes.forEach((box,i)=>{
    if(index===i) return;
    const gap=clearance(boxes[index],box);
    if(!best || best.distance>gap.distance+epsilon) best={...gap,index:i};
  });
  return best;
}

// Translate this rectangle only. An admissible shift is inside the safe
// area and separates each pair along at least one local axis. Its closest
// point lies on a constraint's perpendicular or where two boundaries meet.
function correction(boxes,index) {
  const box=boxes[index];
  const {left,right,top,bottom}=margins(box);
  if(left+right < -epsilon || top+bottom < -epsilon) return null;
  const lines=[[1,0,-left],[1,0,right],[0,1,-top],[0,1,bottom]];
  const neighbours=[];
  boxes.forEach((other,i)=>{
    if(i===index) return;
    const limits=[];
    for(const axis of [...box.axes,...other.axes]){
      if(limits.some(l=>Math.abs(dot(l.axis,axis))>1-1e-14)) continue;
      const [a,b]=extents(box,axis), [c,d]=extents(other,axis);
      limits.push({axis,lo:c-b,hi:d-a});
    }
    neighbours.push(limits);
  });
  let best=null;
  const included=new Set();
  // Add boundaries only for obstacles that actually block a candidate.
  function check(x,y) {
    if(x < -left-epsilon || x > right+epsilon || y < -top-epsilon || y > bottom+epsilon) return;
    const distance=Math.hypot(x,y);
    if(best && distance>=best.distance-epsilon) return;
    for(const limits of neighbours) {
      const blocked=limits.every(({axis,lo,hi})=>{
        const n=dot(axis,[x,y]);
        return n > lo+epsilon && n < hi-epsilon;
      });
      if(!blocked) continue;
      if(!included.has(limits)){
        included.add(limits);
        for(const {axis,lo,hi} of limits) lines.push([...axis,lo],[...axis,hi]);
      }
      return;
    }
    best={x,y,distance};
  }
  check(0,0);
  for(let i=0;i<lines.length;i++) {
    const [u,v,c]=lines[i];
    if(best && Math.abs(c)>best.distance+epsilon) continue;
    check(u*c,v*c);
    for(let j=0;j<i;j++){
      const [r,s,t]=lines[j],det=u*s-r*v;
      if(Math.abs(det)>1e-12) check((c*s-t*v)/det,(u*t-r*c)/det);
    }
  }
  return best;
}
