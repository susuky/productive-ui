const run = require('./runner.cjs');
const fs = require('node:fs');
const {strict:assert} = require('node:assert');
const sample = JSON.parse(fs.readFileSync('site/sample.json'));
const tag=process.argv[2] || 'proof';

run(async({width,height,phone,p,press,open,url,errors})=>{
  const evidence=[];
  let stage = 'ready';
  const field = name=>'#edit input[name="'+name+'"]';
  const get = name=>p.locator(field(name)).inputValue();
  const edit = async (name,value)=>{
    await press(field(name));
    await p.locator(field(name)).fill(String(value));
    await p.keyboard.press('Enter');
  };
  const check = async (stageName, page=p)=>{
    stage = stageName;
    const result = await page.evaluate(()=>{
      const paper = document.querySelector('#paper').getBoundingClientRect();
      const selected = document.querySelector('#list [aria-pressed=true]');
      const dims = [innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight];
      const rects=Array.from(document.querySelectorAll('header, .selected, .page-bar, #edit input, #edit button, #warning, #status')).map(el=>el.getBoundingClientRect());
      return {dims,locale:navigator.language,dpr:devicePixelRatio,touch:navigator.maxTouchPoints,
        offscreen:rects.filter(r=>r.width && (r.left<-.1 || r.right>innerWidth+.1 || r.bottom>innerHeight+.1)).length,
        sheet:[paper.x,paper.y,paper.width,paper.height],page:document.querySelector('#pages [aria-pressed=true]').textContent,
        sticker:selected?.dataset.id,identity:document.querySelector('#identity').textContent,
        warning:document.querySelector('#warning').textContent,issues:document.querySelector('#status').textContent};
    });
    evidence.push({stageName,...result});
    assert.deepEqual(result.dims,[width,height,width,height]);
    assert.equal(result.locale,'en-US');assert.equal(result.dpr,1);
    assert.equal(result.touch>0,phone);
    assert.equal(result.offscreen,0);
    assert.ok(Math.abs(result.sheet[2]/result.sheet[3]-210/297)<.001);
    if(!stageName.includes('zoomed')){
      assert.ok(result.sheet[0]>=-.1 && result.sheet[1]>=-.1);
      assert.ok(result.sheet[0]+result.sheet[2]<=width+.1 && result.sheet[1]+result.sheet[3]<=height+.1);
    }
    return result;
  }
  const screenshot=async (name,page=p)=>page.screenshot({path:'output/'+tag+'-'+name+'-'+width+'.png'});
  const choose=async id=>{
    if(phone)await press('#browse');
    await press('#list [data-id="'+id+'"]');
  };
  const download = async selector=>{
    const [d]=await Promise.all([p.waitForEvent('download'),press(selector)]);
    const path=await d.path();
    const data=fs.readFileSync(path,'utf8');
    fs.writeFileSync('output/'+tag+'-'+width+'-'+d.suggestedFilename(),data);
    return data;
  };
  const load = async (data,page=p)=>{
    await press('summary',page);
    const [chooser] =await Promise.all([page.waitForEvent('filechooser'),press('#import',page)]);
    await chooser.setFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await page.waitForTimeout(60);
  };
  const drag=async (from,to)=>{
    const r=await p.locator('#paper').boundingBox();
    const x=n=>r.x+n*r.width/210,y=n=>r.y+n*r.height/297;
    if(phone){
      const cdp=await p.context().newCDPSession(p);
      const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
      await touch('touchStart',[{x:x(from[0]),y:y(from[1]),id:1}]);
      for(let i=1;i<=5;i++)await touch('touchMove',[{x:x(from[0]+(to[0]-from[0])*i/5),y:y(from[1]+(to[1]-from[1])*i/5),id:1}]);
      await touch('touchEnd',[]);
      await cdp.detach();
    }else{
      await p.mouse.move(x(from[0]),y(from[1]));await p.mouse.down();
      await p.mouse.move(x(to[0]),y(to[1]),{steps:5});await p.mouse.up();
    }
    await p.waitForTimeout(55);
  };
  try{
    const home=await check('home');assert.equal(home.sticker,'studio-20');
    assert.equal(home.issues,'Ready to print');assert.equal(await p.locator('#list button').count(),9);
    await screenshot('front');
    if(!phone){
      await p.keyboard.press('Tab'); assert.equal(await p.evaluate(()=>document.activeElement.tagName),'SUMMARY');
      await p.keyboard.press('Enter');await p.keyboard.press('Tab');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'export');await p.keyboard.press('Escape');
      await p.focus('#list button:first-child');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
      assert.equal((await check('keyboard selection')).sticker,'studio-21');
      await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.dataset.id),'host');
      await p.keyboard.press('Enter');await p.keyboard.press('Escape');
    }
    await press('#paper [data-id="studio-21"]');
    assert.equal((await check('sheet tap')).sticker,'studio-21');
    assert.equal(await get('x'),'108');
    await edit('x',12);
    const collision=await check('identical positions');assert.match(collision.issues,/2 flagged/);
    assert.match(collision.warning,/Overlaps #1 Studio pass/);
    await screenshot('stack');
    await press('#warning button.message');assert.equal((await check('jump to covered sticker')).sticker,'studio-20');
    assert.equal(await get('date'),'2027-03-20');
    await press('#status');assert.equal((await check('cycle issues')).sticker,'studio-21');
    if(phone){await press('#browse');await check('picker');await screenshot('picker');await press('#browse')}
    await choose('studio-20');
    assert.equal((await check('pick covered sticker')).sticker,'studio-20');
    await press('#warning .move');
    assert.equal((await check('move clear')).issues,'Ready to print');
    await press('#undo');assert.match((await check('undo move')).issues,/2 flagged/);
    await press('#undo');assert.equal((await check('undo exact overlap')).sticker,'studio-21');
    assert.equal(await get('x'),'108');
    await edit('x',102);const edge=await check('touching');
    assert.equal(edge.issues,'Ready to print');assert.match(edge.warning,/Touches/);
    await edit('x',103);assert.match((await check('close gap')).warning,/1 mm to/);
    await press('#warning .move');assert.match((await check('space out')).warning,/2 mm to/);
    for(let i=0;i<3;i++)await press('#undo');
    assert.equal(await get('x'),'108');
    await drag([45,32],[65,32]);
    const moved=await check('drag overlap');assert.match(moved.issues,/2 flagged/);assert.equal(moved.sticker,'studio-20');
    assert.ok(Math.abs(+await get('x')-32)<.5);
    await screenshot('drag');
    if(phone)await press('#undo');else await p.keyboard.press('Control+z');
    assert.equal(await get('x'),'12');assert.equal(await p.locator('#undo').isDisabled(),true);
    await edit('x',5);assert.equal((await check('inside boundary')).issues,'Ready to print');
    await edit('x',4.9);assert.match((await check('cross boundary')).warning,/Outside 5 mm/);
    await press('#left');const multi=await check('quarter turn');
    assert.equal(await get('rotation'),'-90');assert.match(multi.warning,/Outside.*Overlaps/);
    await screenshot('turn');
    await press('#right');assert.equal(await get('rotation'),'0');
    await press('#warning .move');assert.equal((await check('safe area repair')).issues,'Ready to print');
    await press('#zoom');await check('zoomed');await screenshot('zoom');
    await press('#zoom');assert.deepEqual((await check('fit')).sheet,home.sheet);
    await press('#pages button:nth-child(2)');
    assert.equal((await check('switch page')).page,'Spare');
    assert.equal(await p.locator('#list button').count(),5);
    await choose('staff');
    for(const [name,value] of [['x',119.5],['y',158.2],['width',71.8],['height',29.2],['rotation',17.5]]){
      await edit(name,value);assert.equal(await get(name),String(value));
      await check('field '+name);
    }
    if(phone)await press('#textMode');
    await edit('text','Spare & café <#5>');await edit('date','2028-02-20');
    await check('text and date');
    await screenshot('letters');
    if(phone)await press('#textMode');
    if(phone)await press('#save');else await p.keyboard.press('Control+s');
    const state = await p.evaluate(()=>JSON.parse(localStorage.getItem('paperform:'+location.pathname)));
    assert.equal(state.page,'p-spare');assert.equal(state.sticker,'staff');assert.equal(state.project.pages.length,2);
    const sticker=state.project.pages[1].stickers[4];
    assert.deepEqual(sticker,{...sample.pages[1].stickers[4],x:119.5,y:158.2,width:71.8,height:29.2,rotation:17.5,text:'Spare & café <#5>',date:'2028-02-20'});
    await p.reload();await p.waitForSelector('#paper [data-id]');
    assert.equal((await check('reload after save')).sticker,'staff');
    assert.equal(await get('rotation'),'17.5');assert.equal(await get('text'),sticker.text);
    await screenshot('resume');
    await press('summary');
    const exported=JSON.parse(await download('#export'));
    assert.deepEqual(exported.selection,{page:'p-spare',sticker:'staff'});
    assert.deepEqual(exported.pages,state.project.pages);assert.equal(exported.version,1);
    const svg=await download('#download');
    const svgCheck=await p.evaluate(raw=>{
      const root=new DOMParser().parseFromString(raw,'image/svg+xml').documentElement;
      const current=[...document.querySelectorAll('#paper [data-id]')].map(node=>{
        const copy=node.cloneNode(true);
        for(const key of ['role','aria-label','data-id'])copy.removeAttribute(key);
        return copy;
      });
      return [root.tagName,root.getAttribute('width'),root.getAttribute('height'),root.getAttribute('viewBox'),root.children.length,
        [...root.children].every((node,i)=>node.isEqualNode(current[i])),root.children[4]?.getAttribute('transform'),root.children[4]?.textContent];
    },svg);
    assert.deepEqual(svgCheck,['svg','210mm','297mm','0 0 210 297',5,true,'translate(119.5 158.2) rotate(17.5 35.9 14.6)','Spare & café <#5>2028-02-20']);
    await p.evaluate(()=>{window.print=()=>{window.requestedPrint=true;window.dispatchEvent(new Event('beforeprint'))}});
    await press('#print');
    assert.equal(await p.evaluate(raw=>!!window.requestedPrint&&new XMLSerializer().serializeToString(document.querySelector('#output svg'))===raw,svg),true);
    const pdf=await p.pdf({preferCSSPageSize:true,printBackground:true,path:'output/'+tag+'-print-'+width+'.pdf'});
    let bytes=pdf.toString('latin1');
    const media=bytes.match(/\/MediaBox\s*\[([^\]]+)/)[1].split(/\s+/).map(Number);
    assert.equal(bytes.match(/\/Type\s*\/Page\b/g)?.length,1);
    assert.ok(Math.abs(media[2]-595.28)<1&&Math.abs(media[3]-841.89)<1);
    evidence.push({svgCheck,media});
    const fresh=await open();
    await load(exported,fresh);
    assert.equal((await check('portable import',fresh)).sticker,'staff');
    assert.equal(await fresh.locator(field('text')).inputValue(),sticker.text);
    await press('#undo',fresh);assert.equal((await check('undo import',fresh)).sticker,'studio-20');
    await fresh.context().close();
    await load({version:1,name:'broken',pages:[]});
    assert.equal((await check('reject invalid import')).sticker,'staff');assert.match(await p.locator('#toast').textContent(),/Choose a Paperform/);
    const older=structuredClone(sample);
    older.name='A really long project label · '.repeat(7);
    older.pages[0].stickers[0].text='Very long sticker name '.repeat(10);
    older.pages[0].stickers[0].date='Friday '.repeat(10);
    older.pages[0].name='Extremely long page name '.repeat(8);
    older.pages[1].stickers[1].id='studio-20';
    await load(older);assert.equal((await check('version one import')).sticker,'studio-20');
    await screenshot('long');
    await press('#undo');assert.equal((await check('restore after import')).sticker,'staff');
    const legacy={project:older,page:'p-spare',sticker:'studio-20'};
    await p.evaluate(old=>localStorage.setItem('paperform:'+location.pathname,JSON.stringify(old)),legacy);
    await p.reload();await p.waitForSelector('#paper [data-id]');
    const migrated=await check('legacy save with same ID on two pages');
    assert.equal(migrated.page,'Spare');assert.equal(migrated.sticker,'studio-20');assert.match(migrated.identity,/Thank you/);
    await choose('desk');
    await p.reload();await p.waitForSelector('#paper [data-id]');
    assert.equal((await check('navigation only reload')).sticker,'desk');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,evidence.length,'checkpoints',media);
  }catch(err){
    console.error('FAIL',width,stage,err.message);await screenshot('failed');throw err;
  }finally{
    fs.writeFileSync('output/'+tag+'-checks-'+width+'.json',JSON.stringify({evidence,errors},null,2));
  }
})
