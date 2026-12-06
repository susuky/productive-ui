export async function run({page,context,fs,path,root,evidence,h,t}) {
 await page.goto('about:blank');
 const touchContext=await context.browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,acceptDownloads:true});
 const touchPage=await touchContext.newPage();touchPage.setDefaultTimeout(12000);
 const pending=[],events=[];
 touchPage.on('download',d=>{const event={url:d.url(),suggestedFilename:d.suggestedFilename()};events.push(event);pending.push(d.failure().then(error=>{event.error=error;}));});
 try {
  await touchPage.goto('http://127.0.0.1:19810/?note=f20fbd09-3c54-48bb-aba3-b2a926cf04f9');
  await touchPage.locator('canvas.excalidraw__canvas.interactive').waitFor();
  await touchPage.evaluate(()=>{window.__touchEvidence=[];for(const type of ['pointerdown','pointerup'])document.addEventListener(type,e=>{if(e.pointerType==='touch')window.__touchEvidence.push({type,pointerType:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY});},true);});
  await touchPage.getByRole('button',{name:'展開繪圖工具',exact:true}).tap();await h.settled(touchPage);
  let point=await h.point(touchPage,'5-wg3Qo2wBXRzTSnkTvCV',.1,.2);await touchPage.touchscreen.tap(point.x,point.y);
  await touchPage.getByRole('button',{name:'編輯',exact:true}).tap();
  await touchPage.getByRole('button',{name:'顯示全部內容',exact:true}).tap();
  const normal=await h.observe(touchPage,evidence,'candidate02-touch-fit-normal');
  const panel=touchPage.locator('.App-mobile-menu'),box=await panel.boundingBox(),scrollBefore=await panel.evaluate(e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight}));
  const cdp=await touchContext.newCDPSession(touchPage),x=box.x+box.width*.7,start=box.y+box.height-28,end=box.y+28;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:8,x,y:start}]});
  for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{id:8,x,y:start+(end-start)*i/8}]});await h.settled(touchPage);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await h.settled(touchPage);
  const scrollAfter=await panel.evaluate(e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight}));
  await touchPage.screenshot({path:path.join(evidence,'candidate02-touch-properties-scrolled.png')});
  await panel.evaluate(e=>e.scrollTop=0);
  const initial=await touchPage.evaluate(t.enlargeText,2);fs.writeFileSync(path.join(evidence,'candidate02-touch-text2x-initial.json'),JSON.stringify(initial,null,2));
  await touchPage.getByRole('button',{name:'顯示全部內容',exact:true}).tap();
  const fit=await h.observe(touchPage,evidence,'candidate02-touch-fit-text2x');
  const fitted=await touchPage.evaluate(t.observeEnlargedText,'post-fit');fs.writeFileSync(path.join(evidence,'candidate02-touch-text2x-post-fit.json'),JSON.stringify(fitted,null,2));
  point=await h.point(touchPage,'6e27851e-d9d3-4884-a593-7cd15bfe268a',.45,.45);
  await touchPage.touchscreen.tap(point.x,point.y);
  await touchPage.getByRole('button',{name:'聚焦所選卡片',exact:true}).tap();
  const afterReading=await touchPage.evaluate(t.observeEnlargedText,'after-reading-rerender');fs.writeFileSync(path.join(evidence,'candidate02-touch-text2x-reading-rerender.json'),JSON.stringify(afterReading,null,2));
  await touchPage.evaluate(t.restoreText);const reading=await touchPage.evaluate(t.enlargeText,2);
  fs.writeFileSync(path.join(evidence,'candidate02-touch-text2x-reading-fresh.json'),JSON.stringify(reading,null,2));
  await touchPage.screenshot({path:path.join(evidence,'candidate02-touch-source-card-reading-text2x.png')});
  await h.exportNative(touchPage,evidence,'candidate02-touch-reading-native');
  await touchPage.getByRole('button',{name:'開啟原筆記',exact:true}).tap();
  await touchPage.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
  const afterSource=await touchPage.evaluate(t.observeEnlargedText,'after-source-note-rerender');fs.writeFileSync(path.join(evidence,'candidate02-touch-text2x-source-rerender.json'),JSON.stringify(afterSource,null,2));
  await touchPage.evaluate(t.restoreText);const sourceText=await touchPage.evaluate(t.enlargeText,2);
  fs.writeFileSync(path.join(evidence,'candidate02-touch-text2x-source-fresh.json'),JSON.stringify(sourceText,null,2));
  await touchPage.screenshot({path:path.join(evidence,'candidate02-touch-original-note-text2x.png')});
  const fullText=await touchPage.getByRole('textbox',{name:'筆記內容',exact:true}).innerText(),inputs=JSON.parse(fs.readFileSync(path.join(evidence,'original35-original-inputs.json'),'utf8'));
  const paragraphs=inputs.longNote.paragraphs.map(p=>p.startsWith('Revision target:')?inputs.longNote.revision:p);
  const result={normal,fit,scrollBefore,scrollAfter,scrollSucceeded:scrollAfter.top>scrollBefore.top,all12ParagraphsRetained:paragraphs.every(p=>fullText.includes(p)),sourceUrl:touchPage.url(),typography:{fit:fitted.complete,reading:reading.complete,source:sourceText.complete,readingRerender:{complete:afterReading.complete,disconnected:afterReading.disconnectedCount,added:afterReading.addedCount},sourceRerender:{complete:afterSource.complete,disconnected:afterSource.disconnectedCount,added:afterSource.addedCount}},touchEvents:await touchPage.evaluate(()=>window.__touchEvidence)};
  fs.writeFileSync(path.join(evidence,'candidate02-touch-source-journey.json'),JSON.stringify(result,null,2));
  fs.writeFileSync(path.join(evidence,'candidate02-touch-original-note-full-text.txt'),fullText);
  return result;
 } catch(error) {
  fs.writeFileSync(path.join(evidence,'candidate02-touch-journey-failure.json'),JSON.stringify({error:String(error),stack:error.stack},null,2));
  await touchPage.screenshot({path:path.join(evidence,'candidate02-touch-journey-failure.png')}).catch(()=>{});
  throw error;
 } finally {
  await Promise.allSettled(pending);fs.writeFileSync(path.join(evidence,'candidate02-touch-download-events.json'),JSON.stringify(events,null,2));
  await touchContext.close();
 }
}
