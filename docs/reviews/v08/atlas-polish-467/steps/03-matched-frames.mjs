export default async function(g){
 const {fs,path}=g;const widths=[1440,390,320],rows=[];
 const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right};};
 for(const side of ['before','after'])for(const view of ['today','plans','active']){
  const app=g.apps[side+'-'+(view==='active'?'active':'complete')],p=app.page;
  for(const width of widths){await p.setViewportSize({width,height:width===1440?900:width===390?844:568});await p.goto('http://127.0.0.1:'+app.port+'/#/'+(view==='plans'?'plans':''),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.evaluate(()=>window.scrollTo(0,0));
   const frame=side+'-'+view+'-'+width;await g.capture('frames/'+frame,p);
   const metrics=await p.evaluate(()=>{
    const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right};};
    const nav=document.querySelector('.mobile-nav'),navStyle=nav&&getComputedStyle(nav),navRect=nav&&navStyle.display!=='none'?box(nav):null,limit=navRect?.y??innerHeight;
    const card=document.querySelector('.program-library-card[data-pending]'),title=card?.querySelector('.plan-library-title h2'),draft=card?.querySelector('.program-pending'),week=card?.querySelector('.program-week-preview');
    const sessions=[...(week?.querySelectorAll('li')||[])].map(e=>({text:e.innerText,rect:box(e),fullyAboveNav:box(e).bottom<=limit}));
    return{viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),nav:navRect&&{rect:navRect,background:navStyle.backgroundColor},card:box(card),title:title&&{text:title.textContent,rect:box(title),fontSize:getComputedStyle(title).fontSize},draft:draft&&{text:draft.innerText,rect:box(draft)},sessions,visibleSessions:sessions.filter(r=>r.fullyAboveNav).length,allProgramTitles:[...document.querySelectorAll('.plan-library-title h2')].map(e=>e.textContent),allProgramMetadata:[...document.querySelectorAll('.plan-library-metadata')].map(e=>e.textContent),mainText:document.querySelector('main')?.innerText||document.body.innerText,buttons:[...document.querySelectorAll('button,a,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&r.y>=0&&r.bottom<=innerHeight;}).map(e=>({role:e.tagName,name:e.getAttribute('aria-label')||e.textContent.trim(),rect:box(e)}))};
   });
   await fs.writeFile(path.join(g.evidence,'frames',frame+'-metrics.json'),JSON.stringify(metrics,null,2));rows.push({side,view,width,image:'evidence/v08/atlas-polish-467/frames/'+frame+'.png',...metrics});
  }
 }
 const comparisons=[];for(const view of ['today','plans','active'])for(const width of widths){const before=rows.find(r=>r.side==='before'&&r.view===view&&r.width===width),after=rows.find(r=>r.side==='after'&&r.view===view&&r.width===width);const textEqual=before.mainText===after.mainText;comparisons.push({view,width,textEqual,allProgramTitlesEqual:JSON.stringify(before.allProgramTitles)===JSON.stringify(after.allProgramTitles),sessionTextsEqual:JSON.stringify(before.sessions.map(r=>r.text))===JSON.stringify(after.sessions.map(r=>r.text)),overflow:[before.overflow,after.overflow],cardHeight:before.card&&[before.card.height,after.card.height],visibleSessions:[before.visibleSessions,after.visibleSessions],firstSessionY:before.sessions[0]&&[before.sessions[0].rect.y,after.sessions[0].rect.y],navigation:[before.nav,after.nav],sourceBefore:'.artifacts/atlas-design-463/b/source',sourceAfter:'.artifacts/atlas-polish-467/source'});}
 await fs.writeFile(path.join(g.evidence,'matched-comparisons.json'),JSON.stringify(comparisons,null,2));
 return comparisons.map(({navigation,...r})=>r);
}
