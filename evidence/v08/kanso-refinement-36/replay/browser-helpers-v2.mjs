import fs from 'node:fs';
import path from 'node:path';
export async function settled(page) {
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
}
export async function observe(page, dir, label) {
 await settled(page);
 const data=await page.evaluate(()=>{
  const host=document.querySelector('.canvas-stage'),ex=host.querySelector('.excalidraw');
  const key=Object.keys(ex).find(k=>k.startsWith('__reactFiber'));let app;
  for(let f=ex[key];f;f=f.return)if(f.stateNode?.history?.undoStack){app=f.stateNode;break;}
  const stage=host.getBoundingClientRect().toJSON(),canvas=host.querySelector('canvas.excalidraw__canvas.interactive').getBoundingClientRect().toJSON();
  const {zoom,scrollX,scrollY,selectedElementIds}=app.state;
  const selectors=['.App-toolbar-container','.App-menu__left','.App-menu_bottom','.App-bottom-bar > .Island','.mobile-misc-tools-container','.App-menu_top__right'];
  const controls=selectors.flatMap(selector=>[...host.querySelectorAll(selector)].map(e=>({selector,className:e.className,visible:e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),bounds:e.getBoundingClientRect().toJSON()})))
   .filter(x=>x.visible&&x.bounds.width&&x.bounds.height&&x.bounds.bottom>stage.top&&x.bounds.top<stage.bottom&&x.bounds.right>stage.left&&x.bounds.left<stage.right);
  const elements=app.scene.getElementsIncludingDeleted();
  const projected=elements.filter(e=>!e.isDeleted).map(e=>{
   const left=canvas.x+(e.x+scrollX)*zoom.value,top=canvas.y+(e.y+scrollY)*zoom.value;
   const r={left,top,right:left+e.width*zoom.value,bottom:top+e.height*zoom.value};
   return {id:e.id,type:e.type,angle:e.angle,bounds:r,intersections:controls.filter(c=>r.right>c.bounds.left&&r.left<c.bounds.right&&r.bottom>c.bounds.top&&r.top<c.bounds.bottom).map(c=>c.selector),outside:r.left<stage.left||r.top<stage.top||r.right>stage.right||r.bottom>stage.bottom};
  });
  return {url:location.href,viewport:{width:innerWidth,height:innerHeight},stage,canvas,camera:{zoom,scrollX,scrollY},selectedElementIds,controls,projected,elements,undoDepth:app.history.undoStack.length,redoDepth:app.history.redoStack.length};
 });
 fs.writeFileSync(path.join(dir,label+'.json'),JSON.stringify(data,null,2));
 await page.screenshot({path:path.join(dir,label+'.png')});
 return {label,elementCount:data.elements.length,camera:data.camera,overlaps:data.projected.filter(x=>x.intersections.length).map(x=>({id:x.id,controls:x.intersections})),outside:data.projected.filter(x=>x.outside).map(x=>x.id)};
}
export async function exportNative(page, dir, label) {
 const menu=page.locator('summary[aria-label="白板檔案與操作"]');
 if(!await menu.evaluate(e=>e.parentElement.open))await menu.click();
 const promise=page.waitForEvent('download');
 await page.getByRole('button',{name:'白板 .excalidraw',exact:true}).click();
 const download=await promise,file=path.join(dir,label+'.excalidraw');
 await download.saveAs(file);
 return {file,suggested:download.suggestedFilename(),bytes:fs.statSync(file).size};
}
export function compare(a,b) {
 const map=v=>v?.elements?{...v,elements:Object.fromEntries(v.elements.map(e=>[e.id,e])),elementOrder:v.elements.map(e=>e.id)}:v;
 const all=[];
 function walk(x,y,p=''){if(JSON.stringify(x)===JSON.stringify(y))return;if(x&&y&&typeof x==='object'&&typeof y==='object'&&!Array.isArray(x)&&!Array.isArray(y)){for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p?p+'.'+k:k);}else all.push({path:p,before:x===undefined?{absent:true}:x,after:y===undefined?{absent:true}:y});}
 walk(map(a),map(b));
 return {allDifferences:all,bookkeepingDifferences:all.filter(x=>/^elements\.[^.]+\.(version|versionNonce|updated)$/.test(x.path)),otherDifferences:all.filter(x=>!/^elements\.[^.]+\.(version|versionNonce|updated)$/.test(x.path))};
}

export async function point(page,id,fx=.5,fy=.5) {
 return page.evaluate(({id,fx,fy})=>{
  const ex=document.querySelector('.excalidraw'),key=Object.keys(ex).find(k=>k.startsWith('__reactFiber'));let app;
  for(let f=ex[key];f;f=f.return)if(f.stateNode?.history?.undoStack){app=f.stateNode;break;}
  const e=app.scene.getElementsIncludingDeleted().find(e=>e.id===id),b=document.querySelector('canvas.excalidraw__canvas.interactive').getBoundingClientRect(),z=app.state.zoom.value;
  return {x:b.x+(e.x+app.state.scrollX+e.width*fx)*z,y:b.y+(e.y+app.state.scrollY+e.height*fy)*z};
 },{id,fx,fy});
}
export async function exportWorkspace(page,dir,label) {
 await page.getByRole('button',{name:'設定',exact:true}).click();
 const event=page.waitForEvent('download');
 await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();
 const d=await event;const file=path.join(dir,label+'.zip');await d.saveAs(file);
 const dialog=page.getByRole('dialog',{name:'設定',exact:true});
 if(await dialog.isVisible())await dialog.getByRole('button',{name:'關閉',exact:true}).click();
 return {file,bytes:fs.statSync(file).size,suggested:d.suggestedFilename()};
}
