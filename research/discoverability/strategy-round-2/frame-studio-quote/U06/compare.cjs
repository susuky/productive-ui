const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 const run=async name=>{
 const p=await browser.newPage({viewport:{width:1280,height:800}});p.setDefaultTimeout(8500);
 let url=JSON.parse(fs.readFileSync('evidence/'+name+'.json')).url;
 if(name==='pilt')url='https://www.custompictureframes.com/blog/how-to-compare-framing-quotes';
 const o={url,started:new Date()};
 try{const r=await p.goto(url,{waitUntil:'domcontentloaded'});o.status=r.status();
 const read=async()=>await p.locator('body').innerText();
 if(name==='imageq'){await p.fill('#widthCm','30');await p.fill('#heightCm','40');await p.waitForTimeout(350);o.result=(await read()).split('您的無框畫報價').at(-1).slice(0,240);}
 if(name==='austin'){await p.waitForTimeout(750);await p.fill('#fcc-w','11.811');await p.fill('#fcc-h','15.748');await p.waitForTimeout(300);o.before=(await read()).split('ONLINE FRAMER ESTIMATE').at(-1).slice(0,240);await p.getByRole('button',{name:'Museum glass'}).first().click();o.after=(await read()).split('ONLINE FRAMER ESTIMATE').at(-1).slice(0,240);}
 if(name==='public'){await p.locator('#total').waitFor();o.before=await p.locator('#total').innerText();await p.click('[data-material="wood:low"]');o.after=await p.locator('#total').innerText();o.actions=await p.locator('.save-buttons').innerText();}
 if(name==='pilt'){o.result=(await read()).split('\n').filter(t=>/glazing|comparison/i.test(t)).slice(0,3);}
 }catch(e){o.error=String(e)}
 o.elapsed=Date.now()-o.started;fs.writeFileSync('evidence/try-'+name+'.json',JSON.stringify(o,null,2));console.log(name,o);
 await p.close();};
 await Promise.all(['imageq','austin','public','pilt'].map(run));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
