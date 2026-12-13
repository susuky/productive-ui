// The four corners returned by bounds are in column order. Compare each
// vertex with the four finite edges of the other rectangle, in both directions.
function clearance(a,b) {
  let shortest = Infinity, points;
  for (const [from,to] of [[a,b],[b,a]]) {
    for (const [i,j] of [[0,1],[1,3],[3,2],[2,0]]) {
      const [x,y] = to.corners[i], dx=to.corners[j][0]-x, dy=to.corners[j][1]-y;
      for (const [u,v] of from.corners) {
        const t = Math.max(0, Math.min(1, ((u-x)*dx + (v-y)*dy)/(dx*dx+dy*dy)));
        const q=x+t*dx, r=y+t*dy, length=Math.hypot(u-q,v-r);
        if(length < shortest) {
          shortest=length;
          points=[u,v,q,r];
        }
      }
    }
  }
  return {gap:shortest,points};
}

const mm = value => value > 1e-7 && value < .01 ? '<0.01 mm' : +(value.toFixed(2)) + ' mm';
const titleOf = s => s.text || 'Untitled';
const identify = (s,i) => '#' + (i+1) + ' ' + titleOf(s) + (s.date ? ' · '+s.date : '');
function inspect() {
  const boxes = sheet.stickers.map(bounds);
  const pairs = [], rows = boxes.map(({corners}) => {
    const x=corners.map(p=>p[0]), y=corners.map(p=>p[1]);
    const edges = [5-Math.min(...x), Math.max(...x)-205, 5-Math.min(...y), Math.max(...y)-292];
    const outside=edges.map((d,i)=> d>1e-7 ? ['left','right','top','bottom'][i]+' '+mm(d) : '').filter(Boolean);
    return {outside,overlap:[],close:[],near:[]};
  });
  for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++) {
    const hit=intersects(boxes[i],boxes[j]);
    const pair=hit ? {i,j,kind:'overlap'} : {i,j,...clearance(boxes[i],boxes[j])};
    if(!hit) pair.kind=pair.gap>1e-7 && pair.gap<5-1e-7 ? 'close':'near';
    rows[i][pair.kind].push({...pair,other:j});
    rows[j][pair.kind].push({...pair,other:i});
    if(pair.kind!=='near') pairs.push(pair);
  }
  rows.forEach(row=>{
    row.kind=row.outside.length||row.overlap.length ? 'problem':row.close.length ? 'close':'ok';
    row.close.sort((a,b)=>a.gap-b.gap);
    row.near.sort((a,b)=>a.gap-b.gap);
  });
  return {rows,pairs};
}

function button(label, selected, action) {
  const node = document.createElement('button');
  node.type='button';
  node.textContent = label;
  if(selected!==null) node.setAttribute('aria-pressed',selected);
  node.onclick = action;
  return node;
}
function span(cls,text) {
  const node=document.createElement('span');
  node.className=cls;
  node.textContent=text;
  return node;
}
function chip(s) {
  const node = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  node.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return node;
}
function summary(s,i,active=false) {
  const copy=span('copy',''), number=span('num','#'+(i+1));
  if(active) number.id='number';
  const title=span('name',titleOf(s));
  title.prepend(number);
  const detail=span('detail',s.date || s.width+' × '+s.height+' mm');
  copy.append(title,detail);
  return [chip(s),copy];
}
function draw(pairs,rows,index) {
  const layer=svg('g');
  const guides=svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  const defs=svg('defs');
  const hatch=svg('pattern',{id:'hatch',width:5,height:5,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'});
  hatch.append(svg('rect',{width:5,height:5,fill:'#ffe8d4',opacity:.76}),svg('rect',{width:2,height:5,fill:'#c33516'}));
  defs.append(hatch);
  const stroke={'vector-effect':'non-scaling-stroke'};
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#919bad','stroke-width':.85,'stroke-dasharray':'3 3',...stroke}));
  sheet.stickers.forEach((s,i)=>{
    const art=artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',identify(s,i));
    art.setAttribute('role','img');
    layer.append(art);
    const kind=rows[i].kind;
    if (kind!=='ok') guides.append(svg('rect',{transform:transform(s),width:s.width,height:s.height,rx:.6,
      stroke:kind==='problem'?'#dc2d0e':'#a86008','stroke-width':kind==='problem'?2:1.3,'stroke-dasharray':'4 2',...stroke}));
  });
  for(const pair of pairs) {
    const {i,j}=pair;
    if(pair.kind==='overlap') {
      const a=sheet.stickers[i], b=sheet.stickers[j];
      const clip=svg('clipPath',{id:'area-'+i+'-'+j});
      clip.append(svg('rect',{transform:transform(a),width:a.width,height:a.height}));
      defs.append(clip);
      const g=svg('g',{'clip-path':'url(#area-'+i+'-'+j+')'});
      g.append(svg('rect',{transform:transform(b),width:b.width,height:b.height,fill:'url(#hatch)'}));
      guides.append(g);
    } else if(i===index||j===index) {
      const [x1,y1,x2,y2]=pair.points;
      guides.append(svg('line',{x1,y1,x2,y2,stroke:'#ab5e00','stroke-width':3,'stroke-linecap':'round',...stroke}));
    }
  }
  const outline=svg('g',{transform:transform(item)});
  for(const [color,width] of [['white',4],['#233fe0',2]]) {
    outline.append(svg('rect',{x:-1.45,y:-1.45,width:item.width+2.9,height:item.height+2.9,rx:1,stroke:color,'stroke-width':width,...stroke}));
  }
  for(const x of [-1.45,item.width+1.45])for(const y of [-1.45,item.height+1.45]) {
    outline.append(svg('circle',{cx:x,cy:y,r:1.4,fill:'white',stroke:'#233fe0','stroke-width':1.5,...stroke}));
  }
  guides.append(outline);
  paper.replaceChildren(defs,layer,guides);
  paper.setAttribute('aria-label',sheet.name+' · A4 sheet · '+identify(item,index)+' selected. Arrow keys move by 1 mm.');
}

function report(row) {
  const warning=$('#warning');
  const issues=[];
  if (row.outside.length) issues.push({title:'Outside 5 mm safe area',detail:row.outside.join(' · ')});
  const relations=[...row.overlap,...row.close];
  if (!relations.length && !issues.length && row.near.length) relations.push(row.near[0]);
  for(const {other,kind,gap} of relations) {
    const otherItem=sheet.stickers[other];
    const kindText=kind==='overlap' ? 'Overlaps' : gap<1e-7 ? 'Edge to edge with' : mm(gap)+' gap to';
    issues.push({title:kindText+' #'+(other+1),other:otherItem,
      detail:titleOf(otherItem)+(otherItem.date?' · '+otherItem.date:'')});
  }
  if(!issues.length) issues.push({title:'Inside safe area',detail:'5 mm inset'});
  warning.className=row.kind;
  const messages=issues.map(({title,detail,other})=>{
    const m=other?button('',null,()=>select(sheet,other)):document.createElement('div');
    m.className='message';
    m.title=title+' · '+detail;
    m.append(span('cause',title),span('related',detail));
    if(other)m.append(span('jump','›'));
    return m;
  });
  warning.replaceChildren(...messages);
}

let flagged=[];
function render(activeField) {
  const {rows,pairs} = inspect();
  const index = sheet.stickers.indexOf(item);
  const errors=rows.filter(r=>r.kind==='problem').length;
  flagged=sheet.stickers.filter((s,i)=>rows[i].kind!=='ok');
  const close=flagged.length-errors;
  $('#project').textContent = project.name;
  $('#undo').disabled = !historyStack.length;
  $('#count').textContent = sheet.stickers.length;
  $('#status').textContent = [errors?errors+' flagged':'',close?close+' close':''].filter(Boolean).join(' · ') || 'Ready to print';
  $('#issues').className=errors?'problem':close?'close':'ok';
  $('#issues').disabled=!flagged.length;
  $('#issues').title=flagged.length?'Next issue · Close means a gap under 5 mm':'Inside safe area, no overlaps';
  $('#identity').replaceChildren(...summary(item,index,true));
  $('#identity').title=identify(item,index);
  report(rows[index]);
  const pages=$('#pages');
  if(pages.owner!==project){
    pages.owner=project;
    pages.replaceChildren(...project.pages.map(page => button(page.name,page===sheet,()=>{if(page!==sheet)select(page,page.stickers[0])})));
  }
  project.pages.forEach((p,i)=>pages.children[i].setAttribute('aria-pressed',p===sheet));
  draw(pairs,rows,index);
  const list=$('#list');
  if(list.owner!==sheet) {
    list.owner=sheet;
    list.replaceChildren(...sheet.stickers.map(s=>button('',s===item,()=>select(sheet,s))));
  }
  sheet.stickers.forEach((s,i)=>{
    const row=list.children[i], kind=rows[i].kind;
    row.setAttribute('aria-pressed',s===item);
    row.className=kind;
    row.replaceChildren(...summary(s,i));
    const badge=kind==='problem'?'!':kind==='close'?'↔':'';
    const status=kind==='problem'? (rows[i].outside.length?'Outside safe area':'Overlap') :kind==='close'? mm(rows[i].close[0].gap)+' gap':'';
    if(badge)row.append(span('badge',badge));
    row.title=identify(s,i)+(status?' · '+status:'');
    row.setAttribute('aria-label',row.title);
  });
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function select(page,s) {
  sheet=page;
  item=s;
  render();
  const list=$('#list'), row=list.children[sheet.stickers.indexOf(item)];
  const {top,bottom}=row.getBoundingClientRect(), viewport=list.getBoundingClientRect();
  if(top<viewport.top)list.scrollTop+=top-viewport.top-2;
  if(bottom>viewport.bottom)list.scrollTop+=bottom-viewport.bottom+2;
  const active=$('#pages [aria-pressed=true]');
  if(active)active.scrollIntoView({block:'nearest',inline:'nearest'});
}

function nudge(dx,dy) {
  record(snapshot(),'move');
  if(dx)item.x=Number((item.x+dx).toFixed(10));
  if(dy)item.y=Number((item.y+dy).toFixed(10));
  render();
}
