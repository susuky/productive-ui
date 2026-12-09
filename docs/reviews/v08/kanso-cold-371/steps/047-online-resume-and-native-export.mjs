
const runtime = await startRuntime('main',27120);
await context.setOffline(false);
if(state.explicitOffline) await state.explicitOffline.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
await page.reload({waitUntil:'domcontentloaded'});
await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
await sleep(2200);
const textNow = await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();
await shot('047-online-resumed-and-synced');
const exported=await state.exportNative('task-one-synced-native.zip');
const result={runtime,textExact:textNow===state.offlineExpected,text:textNow,exported,brief:fs.readFileSync(path.join(root,'docs/reviews/v08/kanso-cold-371/BRIEF.md'),'utf8')};
fs.writeFileSync(path.join(state.ev,'online-resume.json'),JSON.stringify(result,null,2));
return result;
