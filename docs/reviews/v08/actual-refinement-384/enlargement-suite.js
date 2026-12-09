R.measureLayout=async (page)=>page.evaluate(()=>{
 const visible=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return el.checkVisibility()&&r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'};
 const controls=[...document.querySelectorAll('a,button,input,select,textarea,summary,[role=button]')].filter(visible).map(el=>{
  const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {tag:el.tagName,role:el.getAttribute('role'),label:el.getAttribute('aria-label')||el.textContent?.trim()||el.getAttribute('placeholder')||'',value:el.value??null,x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,fontSize:s.fontSize,lineHeight:s.lineHeight,disabled:!!el.disabled,viewportVisible:r.bottom>0&&r.y<innerHeight,horizontalOverflow:r.x<-.5||r.right>innerWidth+.5};
 });
 return {url:location.href,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualScale:visualViewport?.scale},document:{width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},rootFont:getComputedStyle(document.documentElement).fontSize,bodyFont:getComputedStyle(document.body).fontSize,cssZoom:{root:getComputedStyle(document.documentElement).zoom,body:getComputedStyle(document.body).zoom},controls,horizontalOverflow:controls.filter(x=>x.horizontalOverflow),visibleSmallControls:controls.filter(x=>x.viewportVisible&&(x.width<24||x.height<24))};
});
R.sizeResults=[];
R.captureSizing=async (state,w,h,method)=>{
 const p=R.main.page;
 await p.evaluate(R.textTools.restoreText);
 await p.setViewportSize({width:w,height:h});
 await p.evaluate(()=>window.scrollTo(0,0));
 const baseline=await R.measureLayout(p);
 const fonts=method==='normal'?null:await p.evaluate(R.textTools.enlargeText,{factor:2,includeRoot:method==='root200'});
 await R.pause(250);
 const layout=await R.measureLayout(p);
 const name=R.phase+'-'+state+'-'+w+'-'+method;
 await p.screenshot({path:R.path.join(R.ev,'screens',name+'-viewport.png')});
 await p.screenshot({path:R.path.join(R.ev,'screens',name+'-full.png'),fullPage:true});
 await R.fs.writeFile(R.path.join(R.ev,'screens',name+'.aria.txt'),await p.locator('body').ariaSnapshot());
 await R.fs.writeFile(R.path.join(R.ev,name+'.json'),JSON.stringify({state,method,width:w,height:h,baseline,fonts,layout},null,2)+'\n');
 const out={state,width:w,method,fontsComplete:fonts?.complete??null,elementCount:fonts?.elementCount??null,fontMismatch:fonts?.fontMismatchCount??null,root:fonts?.rootFontSize??null,overflow:layout.horizontalOverflow.map(x=>({label:x.label,width:x.width,x:x.x,right:x.right})),documentOverflow:layout.document.scrollWidth-layout.document.width,cssZoom:layout.cssZoom};
 R.sizeResults.push(out);await p.evaluate(R.textTools.restoreText);
 return out;
};
const p=R.main.page;
for(const [w,h] of [[1440,900],[390,844],[320,740]])for(const method of ['normal','root200','body200-fixed-root'])await R.captureSizing('workout',w,h,method);
await p.setViewportSize({width:1440,height:900});
await p.getByRole('button',{name:'Workout notes',exact:true}).click();
for(const [w,h] of [[1440,900],[390,844],[320,740]])for(const method of ['normal','root200','body200-fixed-root'])await R.captureSizing('notes',w,h,method);
await R.fs.writeFile(R.path.join(R.ev,R.phase+'-sizing-suite-summary.json'),JSON.stringify(R.sizeResults,null,2)+'\n');
return R.sizeResults;