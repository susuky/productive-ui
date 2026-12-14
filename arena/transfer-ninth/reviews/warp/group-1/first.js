Object.assign(globalThis,{
 key:async k=>{say("key",k);await p.keyboard.press(k)}, 
 ctl:i=>p.locator('input:visible,button:visible,select:visible,textarea:visible,a:visible,summary:visible,[role=button]:visible,[tabindex]:visible,[contenteditable]:visible').nth(i),
 bt:t=>p.getByRole('button',{name:t,exact:typeof t==='string'}).first(), 
 lab:t=>p.getByLabel(t,{exact:typeof t==='string'}).first(),
 txt:t=>p.getByText(t,{exact:typeof t==='string'}).first(),
 target:(id)=>typeof id==="number"?ctl(id):typeof id==="string"||id instanceof RegExp?bt(id):id,
 short:async (from=0,till=999,lc=0)=>{await wait(200);if(lc)log((await p.locator('body').innerText()).slice(-lc));log((await p.evaluate(()=>[...document.querySelectorAll('input,button,select,textarea,a,summary,[role=button],[tabindex],[contenteditable]')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width>0).map((e,i)=>{let r=e.getBoundingClientRect();return [i,e===document.activeElement?'*':'',e.tagName[0],e.getAttribute('aria-label')||e.title||e.placeholder||'',e.tagName=='SELECT'?e.selectedOptions[0]?.textContent:e.value||e.innerText?.slice(0,33)?.replaceAll("\n"," "),Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)].join(' ')}))).slice(from,till).join('\n'))},
 touch:async (x,y,y2,x2=x)=>{let ts=async(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});say('swipe',x,y,x2,y2);await ts("touchStart",[{x,y}]);for(let i=1;i<=9;i++){await ts("touchMove",[{x:x+(x2-x)*i/9,y:y+(y2-y)*i/9}]);await wait(12)}await wait(115);await ts("touchEnd",[]);await wait(250)},
 seek:async id=>{let l=target(id);await l.waitFor({state:'visible'});let des=String(l).slice(0,165);if(mob){for(let i=0;i<12;i++){let box=await l.boundingBox();if(!box)throw Error("gone "+des);let x=box.x+box.width/2,y=box.y+box.height/2,w=v.width,h=v.height;if(x>=2&&x<w-2&&y>=2&&y<h-2&&await l.evaluate((el,pt)=>el.contains(document.elementFromPoint(...pt)),[x,y])){say("tap",des,x,y);await p.touchscreen.tap(x,y);return}let u=Math.max(18,Math.min(x,w-16)),s=Math.max(-h*.59,Math.min(h*.59,y-h*.5)),sy=s>0?h*.76:h*.24;await touch(u,sy,sy-s)}throw Error("scroll to "+des)}for(let n=0;n<=150;n++){if(await l.evaluate(el=>el===document.activeElement)){say("keyboardTarget",des,"Tabs",n);return}await p.keyboard.press("Tab")}throw Error("not reached "+des)},
 act:async (id,k='Enter')=>{await seek(id);if(!mob)await key(k);await wait(180)},
 type:async(id,val,k='Tab')=>{await seek(id);await key("Control+a");say("type",String(val));await p.keyboard.type(String(val),{delay:32});if(k)await key(k);await wait(160)},
 upload:async(id,f)=>{let [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:4500}),act(id)]);say("choose",f);await fc.setFiles(path.resolve(f.includes('/')?f:orig+'/'+f));await wait(370)},
 save:async(id,tag)=>{let [dl]=await Promise.all([p.waitForEvent('download',{timeout:5500}),act(id)]);let f=dir+'/'+tag+'-'+dl.suggestedFilename();await dl.saveAs(f);say("download",f);log(f);return f},
 inspect:async(n=1300)=>{await wait(200);log((await p.locator("body").innerText()).slice(-n))}
});Object.assign(globalThis,{
 choice:()=>p.locator('input[type=file]:visible').first(),
 open35:async f=>{await act('Import');await upload(choice(),f)},
 edit35:async()=>{await act('Warp settings');await pieces35()},
 pieces35:async()=>{await type(lab(/Pieces$/i),2);await act('Apply settings');await type(lab(/^Repeats$/),5);await type(lab(/^Stripe 3 ends$/),8)},
 finish35:async()=>{await cap(3,"已在設定套用件數 2，直接編輯重複 5 和第三段 8。","observed",3500);let file=await save('Export JSON','handoff');log(read(file));await fresh();await open35(file);await type(lab(/^Repeats$/),3);await wait(3800);let revised=await save('Export JSON','edited');log(read(revised));await openTab();await short(0,15);await cap(4,"新工作階段匯入實際下載的 JSON，內建庫存，重複數改 3 後另存 JSON、同工作階段關頁重開。")}
});Object.assign(globalThis,{
 open35:async f=>{if(mob){await act('Plans');await act('Import JSON')}else await act('Import');await upload(choice(),f)},
 stock35:async()=>{if(mob)await act(txt("Stock"))},
 second35:async()=>{await open35('breakwater.json');await stock35();await cap(2,"透過 Plans → Import JSON 選取原卡。使用內建庫存、切到 Stock 檢視。");await act(txt('Stripes'));await edit35();await stock35();await inspect();await finish35()}
})
