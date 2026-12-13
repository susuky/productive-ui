// Distances are between cut rectangles, in page millimetres. Touching is valid.
const EPS = 1e-7;
const spacing = 3;
const dot = (a,b) => a[0]*b[0] + a[1]*b[1];
const diff = (a,b) => [a[0]-b[0],a[1]-b[1]];
const plus = (a,b) => [a[0]+b[0],a[1]+b[1]];
const scale = (a,t) => [a[0]*t,a[1]*t];
const clamp = (t,l,h) => Math.max(l, Math.min(t,h));

function bounds(s) {
  const angle = (s.rotation % 360) * Math.PI / 180;
  const u = [Math.cos(angle),Math.sin(angle)], v = [-u[1],u[0]];
  const center = [s.x+s.width/2, s.y+s.height/2];
  const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) =>
    plus(center,plus(scale(u,i*s.width/2),scale(v,j*s.height/2))));
  const xs = corners.map(p=>p[0]), ys = corners.map(p=>p[1]);
  const edges = [Math.min(...xs)-5,205-Math.max(...xs),Math.min(...ys)-5,292-Math.max(...ys)];
  return {axes:[u,v],corners,edges};
}

function range(box,axis) {
  const p = box.corners.map(c=>dot(c,axis));
  return [Math.min(...p),Math.max(...p)];
}

// SAT exit distances also work when one rectangle surrounds the other.
function exits(a,b) {
  const moves = [];
  for (const axis of [...a.axes,...b.axes]) {
    const [lo,hi] = range(a,axis);
    const [start,end] = range(b,axis);
    moves.push({n:axis,d:end-lo},{n:scale(axis,-1),d:hi-start});
  }
  return moves;
}

function relation(a,b) {
  const penetration = Math.min(...exits(a,b).map(m=>m.d));
  if (penetration > EPS) return {gap:-penetration};
  // Disjoint rotated boxes can be closest at two corners. Project each
  // vertex onto the opposite finite edges, then centre tied witnesses.
  let best = Infinity, pairs = [];
  function consider(polygon,other,swap) {
    for (const p of polygon) for (let i=0;i<4;i++) {
      const start = other[i], v = diff(other[(i+1)%4],start);
      const q = plus(start,scale(v,clamp(dot(diff(p,start),v)/dot(v,v),0,1)));
      const dist = Math.hypot(...diff(p,q));
      if (dist < best-EPS) { best = dist; pairs = []; }
      if (Math.abs(best-dist)<EPS) pairs.push(swap ? [q,p] : [p,q]);
    }
  }
  consider(a.corners,b.corners,false);
  consider(b.corners,a.corners,true);
  const mean = k => scale(pairs.reduce((sum,p)=>plus(sum,p[k]),[0,0]),1/pairs.length);
  return {gap:best < EPS ? 0 : best,from:mean(0),to:mean(1)};
}

function inspect() {
  const results = sheet.stickers.map(s=>{
    const box = bounds(s);
    return {box,margin:Math.min(...box.edges),others:[]};
  });
  for (let i=0; i<results.length; i++) {
    for (let j=i+1; j<results.length; j++) {
      const {gap,from,to} = relation(results[i].box,results[j].box);
      results[i].others.push({j,gap,from,to});
      results[j].others.push({j:i,gap,from:to,to:from});
    }
  }
  for (const report of results) {
    report.others.sort((a,b)=>a.gap-b.gap);
    report.near = report.others[0];
    report.outside = report.margin < -EPS;
    report.error = report.outside || report.near?.gap < 0;
    report.close = report.near?.gap < spacing-EPS;
    report.state = report.error ? 'error' : report.close ? 'close' : '';
  }
  return results;
}

// Try short translations of this sticker only. Check the whole page before
// offering a correction, including other stickers and all four safe edges.
function suggest(reports,index,goal) {
  const {box,others} = reports[index];
  const [l,r,t,b] = box.edges;
  if (l+r < -EPS || t+b < -EPS) return null;
  let best = Infinity, result = null;
  function tryMove(delta) {
    const dx = clamp(delta[0],-l,r), dy = clamp(delta[1],-t,b);
    const length = Math.hypot(dx,dy);
    if (length > best-EPS || length < EPS) return;
    const pos = {x:+(item.x+dx).toFixed(9),y:+(item.y+dy).toFixed(9)};
    const moved = bounds({...item,...pos});
    if (Math.min(...moved.edges)<-EPS) return;
    if (others.some(({j})=>relation(moved,reports[j].box).gap < goal-EPS)) return;
    best = length;
    result = pos;
  }
  tryMove([0,0]);
  for (const {j,from,to,gap} of others) {
    if (gap > 0 && gap < goal) tryMove(scale(diff(from,to),(goal-gap)/gap));
    const other = reports[j].box;
    for (const {n,d} of exits(box,other)) tryMove(scale(n,d+goal));
    const [a,c,h,k] = other.edges;
    for (const x of [200-c-l+goal,r+a-200-goal]) tryMove([x,0]);
    for (const y of [287-k-t+goal,b+h-287-goal]) tryMove([0,y]);
  }
  return result;
}

function frame(s,attrs) {
  return svg('rect',{transform:transform(s),width:s.width,height:s.height,...attrs});
}

function overlays(reports,index) {
  const g = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  const defs = svg('defs');
  const hatch = svg('pattern',{id:'overlap',width:4,height:4,patternUnits:'userSpaceOnUse',patternTransform:'rotate(36)'});
  hatch.append(svg('rect',{width:4,height:4,fill:'#fff8ef',opacity:.7}),svg('rect',{width:2,height:4,fill:'#c7290b'}));
  const unsafe = svg('clipPath',{id:'unsafe'});
  unsafe.append(svg('path',{'clip-rule':'evenodd',d:'M0 0H210V297H0Z M5 5H205V292H5Z'}));
  defs.append(hatch,unsafe);
  g.append(defs,svg('rect',{x:5,y:5,width:200,height:287,stroke:'#7a859c','stroke-width':.4,'stroke-dasharray':'2 1.7'}));
  reports.forEach((report,i)=>{
    const sticker = sheet.stickers[i];
    if (report.outside) {
      const edge = svg('g',{'clip-path':'url(#unsafe)'});
      edge.append(frame(sticker,{fill:'url(#overlap)'})); g.append(edge);
    }
    const pairs = report.others.filter(p=>p.j>i && p.gap<0);
    if (pairs.length) {
      const clip = svg('clipPath',{id:'cut-'+i});
      clip.append(frame(sticker,{})); defs.append(clip);
      const region = svg('g',{'clip-path':'url(#cut-'+i+')'});
      for (const {j} of pairs) region.append(frame(sheet.stickers[j],{fill:'url(#overlap)'}));
      g.append(region);
    }
    if (report.state) {
      const border = frame(sticker,{stroke:report.error?'#c5290e':'#92500b','stroke-width':1.05,'stroke-dasharray':'3 1.5',rx:1});
      g.append(border);
    }
  });
  const report = reports[index], n = report.near;
  if (n && !report.outside && n.gap>=0) {
    g.append(frame(sheet.stickers[n.j],{stroke:report.close?'#905210':'#182f76','stroke-dasharray':'2 1.8','stroke-width':.72,rx:1}));
  }
  for (const [stroke,width] of [['white',2.1],['#253bd6',1.12]]) {
    g.append(frame(item,{x:-.75,y:-.75,width:item.width+1.5,height:item.height+1.5,rx:1.25,stroke,'stroke-width':width}));
  }
  for (const [cx,cy] of report.box.corners) g.append(svg('circle',{cx,cy,r:1.35,stroke:'white','stroke-width':.6,fill:'#253bd6'}));
  if (n && !report.outside && n.gap>0) {
    const v = diff(n.to,n.from), cross = scale([-v[1],v[0]],2/n.gap);
    const segment = (a,b)=>'M'+a.join(' ')+' L'+b.join(' ');
    const d = segment(n.from,n.to)+[n.from,n.to].map(p=>segment(diff(p,cross),plus(p,cross))).join('');
    g.append(svg('path',{d,stroke:'white','stroke-width':1.9}),svg('path',{d,stroke:report.close?'#9d4700':'#172956','stroke-width':1}));
  }
  return g;
}
