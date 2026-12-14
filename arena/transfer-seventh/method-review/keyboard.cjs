const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const {audioServer,launch}=require('./probe.cjs');
(async()=>{
  const host=await audioServer(),browser=await launch();
  const ctx=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block',locale:'en-US',acceptDownloads:true});
  await ctx.route('**/*',r=>r.request().url().startsWith(host.url)?r.continue():r.abort());
  const page=await ctx.newPage();page.setDefaultTimeout(4500);
  const root=path.join(__dirname,'sound-regions/1440'), evidence={actions:[],trustedKeypresses:0,pointers:0,outcome:'running'};
  const original=JSON.parse(fs.readFileSync(path.join(__dirname,'../preparation/root-inputs/sound-regions/session.json'),'utf8'));
  try {
    page.on('console',m=>{if(m.text()==='key')evidence.trustedKeypresses++;if(m.text()==='pointer')evidence.pointers++});
    await page.goto(host.url);await page.locator('article').first().waitFor();
    await page.evaluate(()=>{document.addEventListener('keydown',e=>{if(e.isTrusted)console.log('key')},true);document.addEventListener('pointerdown',()=>console.log('pointer'),true)});
    async function focus(label,selector){
      for(let n=0;n<48;n++){
        let yes=await page.evaluate(s=>document.activeElement?.matches(s),selector);
        if(yes){evidence.actions.push({label,tabs:n});return}
        await page.keyboard.press('Tab');
      }
      throw Error('Cannot tab to '+label);
    }
    const activate=async(label,s)=>{await focus(label,s);await page.keyboard.press('Enter')};
    const write=async(name,value)=>{await focus(name,'#'+name);await page.keyboard.press('Control+a');await page.keyboard.type(String(value));assert.equal(await page.locator('#'+name).inputValue(),String(value))};
    const commit=async()=>{await activate('Save region','#form [type=submit]');await page.locator('#editor').waitFor({state:'hidden'})};
    const record=async(name)=>{
      const [d]=await Promise.all([page.waitForEvent('download'),activate('Save session','#save')]);
      const file=path.join(root,'keyboard-'+name+'.json');await d.saveAs(file);
      const a=JSON.parse(fs.readFileSync(file,'utf8'));assert.deepEqual(a.regions.slice(0,5),original.regions);return a;
    };
    await activate('Add region','#add');
    await write('label','Rail');await write('start',11231);await write('end',12367);await write('note','Platform');await commit();
    let v=await record('added');assert.equal(v.regions.length,6);const id=v.regions.at(-1).id;
    assert.deepEqual(v.regions[5],{id,label:'Rail',startMs:11231,endMs:12367,note:'Platform',tags:[]});
    await activate('Edit '+id,'[data-id="'+id+'"] button:nth-child(2)');await write('note','Platform 2');await commit();
    v=await record('edited');assert.equal(v.regions[5].note,'Platform 2');
    await activate('Delete '+id,'[data-id="'+id+'"] button:nth-child(3)');assert.equal((await record('deleted')).regions.length,5);
    await activate('Undo','#undo');
    assert.deepEqual(await record('restored'),v);
    assert.equal(evidence.pointers,0);assert(evidence.trustedKeypresses>0);evidence.outcome='pass';
  }catch(e){evidence.outcome='fail';evidence.error=e.stack;console.error(e);process.exitCode=1}
  finally{await ctx.close();await browser.close();host.server.close();fs.writeFileSync(path.join(root,'keyboard.json'),JSON.stringify(evidence,null,2)+'\n');console.log(evidence)}
})().catch(e=>{console.error(e);process.exitCode=1});
