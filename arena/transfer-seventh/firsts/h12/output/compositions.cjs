require('./host.cjs')(async start=>{
 const {p,file,hit,shot}=await start(320);
 const item=()=>p.locator('#main_menu .menu_dropdown').last().locator('a');
 await hit(p.locator('#main_menu .menu_bar a').first()); await hit(item().nth(1)); await file(()=>hit(item().first()),'input/fixtures/harbor-draft.json');
 await p.waitForFunction(()=>AppConfig.layers.length===2);await shot('original-open');
 const before=await p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 await hit(p.locator('#mobile_menu_button'));await p.waitForTimeout(350);await shot('original-drawer');await p.waitForTimeout(4700);await hit(p.locator('#layers .visibility').first());
 const after=await p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 await p.evaluate(([before,after])=>{
  const sample=document.createElement('div');
  sample.innerHTML='<div style="position:fixed;inset:0;z-index:100000;background:#202525;display:grid;place-content:center;padding:12px"><header style="display:flex;justify-content:space-between;line-height:50px"> <span>Before</span> <span style="color:#aae9af">Split</span> <span>After</span></header><div style="width:296px;height:197px;position:relative;background:url('+after+') center/cover"><img style="position:absolute;clip-path:inset(0 50% 0 0)" width=296 src="'+before+'"><div style="position:absolute;left:50%;width:2px;background:white;top:0;bottom:0"><b style="position:absolute;font:20px/32px sans-serif;top:50%;border-radius:20px;background:white;color:black;text-align:center;width:32px;transform:translate(-50%,-50%)">↔</b></div></div></div>';document.body.append(sample)
 },[before,after]);await shot('study-center');
 await p.evaluate(()=>{document.querySelector('body>div:last-child b').style.top='100%'});await shot('study-below');
},'input/product')
