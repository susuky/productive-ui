import {fresh,finish,sizes,log,capture,audit} from './common.mjs';
try{
await Promise.all(sizes.map(async ([w,h])=>{
  const p=await fresh(w,h),tap=w<800?'tap':'click';
  await capture(p,w+'-home');
  const row=p.locator('[data-id="E50-S007"].row');
  await row[tap]();await capture(p,w+'-edit');
  await p.locator('[data-action="move"]:visible').last()[tap]();await capture(p,w+'-move');
  await p.keyboard.press('Escape');
  await p.locator('#file')[tap]();await capture(p,w+'-file');
  await p.keyboard.press('Escape');
  await audit(p,w+'-home',true);
  await row[tap]();await audit(p,w+'-edit',true);
  await p.locator('#panel [data-action="move"]')[tap]();await audit(p,w+'-move');
  await p.keyboard.press('Escape');await p.locator('#file')[tap]();await audit(p,w+'-file');
  await p.context().close();
}));
}finally{await finish()}
