import {pathToFileURL} from 'node:url';
export default async s=>{
 const observed=[];
 for(const entry of s.contexts.filter(c=>/^refined-\d+$/.test(c.name))){
  const data=await entry.page.evaluate(()=>({url:location.href,viewport:innerWidth,rootFont:getComputedStyle(document.documentElement).fontSize,bodyWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,hash:location.hash,detailsOpen:document.querySelector('details').open,textVisible:!!document.querySelector('#text-handoff').getClientRects().length,textFont:getComputedStyle(document.querySelector('#text-handoff li')).fontSize,note:document.querySelector('details .note').textContent,diagram:{scrollLeft:document.querySelector('.diagram-container').scrollLeft,scrollWidth:document.querySelector('.diagram-container').scrollWidth,clientWidth:document.querySelector('.diagram-container').clientWidth},text:document.querySelector('details').innerText}));
  observed.push({name:entry.name,...data});
 }
 await s.record('operated-browser-recovery.json',{reason:'Original browser flow completed; final full-page native SVG screenshot timed out before the combined receipt was saved.',observed});
 const nativeEntry=s.contexts.find(c=>c.name==='native-svg');
 const native=await nativeEntry.page.evaluate(()=>({url:location.href,viewport:{width:innerWidth,height:innerHeight},viewBox:document.documentElement.getAttribute('viewBox'),rect:{width:document.documentElement.getBoundingClientRect().width,height:document.documentElement.getBoundingClientRect().height},text:[...document.querySelectorAll('text')].map(t=>t.textContent),remoteReferences:[...document.querySelectorAll('[href],[src]')].map(el=>el.getAttribute('href')||el.getAttribute('src')).filter(v=>/^https?:/.test(v))}));
 await s.record('refined-native-svg.json',native);
 try{await nativeEntry.page.screenshot({path:s.path.join(s.evidence,'refined-native-svg-viewport.png'),fullPage:false,timeout:10000});native.viewportCaptured=true;}catch(error){native.viewportCaptured=false;native.screenshotError=String(error);await s.record('native-svg-screenshot-failure.json',native);}
 const model=JSON.parse(await s.fs.readFile(s.path.join(s.docs,'print-studio/model.json'),'utf8'));
 const next=structuredClone(model);next.job.id='low-tide-next-run';next.job.copies=144;next.reservation={id:'LT-15DEC',slot:'15 December 2026 · 10:00–12:00 UTC',deadline:'13 December 2026 · 12:00 UTC'};
 const modelFile=s.path.join(s.docs,'print-studio/next-job.json');
 await s.fs.writeFile(modelFile,JSON.stringify(next,null,2)+'\n');
 const output=s.path.join(s.evidence,'next-job'),renderer=s.path.join(s.docs,'print-studio/render.mjs');
 const generation=await s.runChild('next-job-generation',['node',renderer,modelFile,output]);
 const html=s.path.join(output,'swimlane.html');
 const check=await s.mcpCall('tools/call',{name:'check',arguments:{path:html}},'next-job-check');
 const render=await s.mcpCall('tools/call',{name:'render',arguments:{path:html,scale:1}},'next-job-render');
 const png=await s.mcpCall('tools/call',{name:'export',arguments:{path:html,format:'png'}},'next-job-png-export');
 const svg=await s.runChild('next-job-svg-export',[s.diagramPython,s.path.join(s.diagramTools,'scripts/export_svg.py'),html,s.path.join(output,'swimlane.svg'),'--system-fonts']);
 const offline=await s.runChild('next-job-offline-check',[s.diagramPython,s.path.join(s.diagramTools,'scripts/self_check.py'),'--offline',html]);
 const context=await s.browser.newContext({offline:true,viewport:{width:1280,height:900}}),page=await context.newPage();s.contexts.push({name:'next-job',context,page});
 const requests=[];page.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url());});
 await page.goto(pathToFileURL(html).href);await page.evaluate(()=>document.fonts.ready);await s.shot('next-job-offline',page);
 await page.getByRole('link',{name:'Read handoff',exact:true}).click();
 const nextRead=await page.evaluate(()=>({detailsOpen:document.querySelector('details').open,text:document.querySelector('details').innerText,note:document.querySelector('details .note').textContent}));
 const svgSource=await s.fs.readFile(s.path.join(output,'swimlane.svg'),'utf8');
 const noteExact=nextRead.note===model.note;
 const sourceAssociation={job:next.job,reservation:next.reservation,noteExact,bodyHasNewQuantity:nextRead.text.includes('144 copies'),bodyHasNewSlot:nextRead.text.includes('LT-15DEC'),bodyHasNewDeadline:nextRead.text.includes(next.reservation.deadline),staleReservationInSvg:svgSource.includes('LT-14DEC'),staleQuantityInSvg:svgSource.includes('120 copies'),svgNewSlot:svgSource.includes('LT-15DEC'),svgNewDeadline:svgSource.includes(next.reservation.deadline)};
 const pngContext=await s.browser.newContext({offline:true,viewport:{width:1280,height:900}}),pngPage=await pngContext.newPage();s.contexts.push({name:'native-png',context:pngContext,page:pngPage});
 await pngPage.goto(pathToFileURL(s.path.join(output,'swimlane.png')).href);await pngPage.locator('img').waitFor();
 const pngNative=await pngPage.locator('img').evaluate(el=>({complete:el.complete,naturalWidth:el.naturalWidth,naturalHeight:el.naturalHeight,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
 await pngPage.screenshot({path:s.path.join(s.evidence,'next-job-native-png.png'),fullPage:false,timeout:15000});
 const result={generation,check:check.result||check.error,render:render.result||render.error,png:png.result||png.error,svg,offline,externalRequests:requests,sourceAssociation,pngNative,refinedBrowser:observed.map(({text,note,...row})=>({...row,noteExact:note===model.note})),nativeSvg:native};
 await s.record('continuation-and-offline.json',result);
 return result;
};