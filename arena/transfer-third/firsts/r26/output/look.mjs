import {shot,check,bothSizes,click,start} from './start.mjs';
await start(async open=>{
  const p=await open(1366,800);
  await shot(p,'cold');await check(p,'cold');
  await p.setViewportSize({width:320,height:568});
  await shot(p,'cold320');await check(p,'cold320');await bothSizes(p,'cold320');
  await p.setViewportSize({width:1366,height:800});
  await click(p,'pick');
  await click(p,'library');await shot(p,'modal');await check(p,'modal');
  await p.locator('dialog .choose').nth(3).click();
  await click(p,'library');await p.locator('dialog .choose').nth(1).click();
  await click(p,'less');
  await shot(p,'active');await check(p,'active');await bothSizes(p,'active');
  for (const w of [390,320]){
    await p.setViewportSize({width:w,height:w===390?710:568});await shot(p,'active'+w);await check(p,'active'+w);await bothSizes(p,'active'+w);
  }
})
