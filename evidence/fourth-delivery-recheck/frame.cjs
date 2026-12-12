// Use Node and project Playwright from the repo root. A second argv may specify a local app URL.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const site = process.argv[3] || "https://susuky.github.io/productive-ui/studies/frame-studio/";
const label = process.argv[2];
(async()=>{
  const b=await chromium.launch({channel:"chrome"});
  try {
    const p=await b.newPage({viewport:{width:340,height:570},isMobile:true,hasTouch:true,locale:'zh-TW'});
    p.setDefaultTimeout(8000);
    let resume;
    const pending = new Promise(r=>resume=r);
    await p.route("**/assets/mountain.svg",async route=>{await pending;await route.continue()});
    await p.goto(site,{waitUntil:"domcontentloaded"});
    await p.waitForTimeout(350);
    const byId=id=>p.locator("#"+id), tap=id=>byId(id).tap();
    const create=async()=>{
      await tap("new-job");
      for(const [key,value] of Object.entries({title:'松風',customer:'林',width:'35',height:'40'}))await byId(key).fill(value);
      await tap("save-job");
      await p.waitForTimeout(520);
    };
    const before=await byId("new-job").isEnabled()&&await byId("new-job").isVisible();
    if(before)await create();
    resume();
    await p.locator(".record").first().waitFor({state:"attached"});
    await p.waitForTimeout(1250);
    if(!before)await create();
    await p.reload();
    await byId("back-list").waitFor({state:"visible"});
    await tap("back-list");
    await tap("data-open");
    const [d]=await Promise.all([p.waitForEvent("download"),tap("export-workspace")]);
    const data=fs.readFileSync(await d.path());
    const result={site,observedAt:new Date().toISOString(),canCreateBeforeReady:before,bytes:data.length,records:JSON.parse(data).records.map(r=>[r.code,r.title,r.width,r.height])};
    console.log(JSON.stringify(result,null,2));
    if(label)fs.writeFileSync(path.join(__dirname,label+".json"),data,{flag:"wx"});
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

