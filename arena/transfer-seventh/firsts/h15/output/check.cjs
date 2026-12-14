const run=require('./host.cjs'),gesture=require('./gesture.cjs'),fs=require('fs'),assert=require('node:assert/strict');
const suite=process.argv[2]||'pass1';
const dir='output/'+suite;
fs.mkdirSync(dir,{recursive:true});
const canvas='#canvas_minipaint';
const snapshot=page=>page.evaluate(()=>{
  const src=document.createElement('canvas');
  src.width=AppConfig.WIDTH;src.height=AppConfig.HEIGHT;
  const ctx=src.getContext('2d');ctx.imageSmoothingEnabled=false;
  Layers.convert_layers_to_canvas(ctx,null,false);
  if(!AppConfig.TRANSPARENCY){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='white';ctx.fillRect(0,0,src.width,src.height)}
  return src.toDataURL();
});
const readState=p=>p.evaluate(()=>({
  project:FileSave.export_as_json(),active:AppConfig.layer.id,tool:AppConfig.TOOL.name,zoom:AppConfig.ZOOM,
  history:State.action_history.map(a=>a.action_id),index:State.action_history_index
}));
const proofImage=p=>p.evaluate(()=>document.querySelector('#proof-image').toDataURL());
const proofCut=p=>p.evaluate(()=>Number(document.querySelector('#proof-divider').ariaValueText.split(', ')[1].split(' ')[0]));
const asPNG=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64');
const compare=(p,actual,before,after,cut)=>p.evaluate(async({actual,before,after,cut})=>{
  async function pixels(url){
    const i=new Image();i.src=url;await i.decode();
    const c=document.createElement('canvas');
    c.width=i.naturalWidth;c.height=i.naturalHeight;
    const ctx=c.getContext('2d');ctx.drawImage(i,0,0);
    return ctx.getImageData(0,0,c.width,c.height);
  }
  const [test,left,right]=await Promise.all([actual,before,after].map(pixels));
  const {width,height}=test;
  const result={width,height,cut,badPixels:0,changedOnLeft:0,changedOnRight:0};
  if(left.width!==width||right.width!==width||left.height!==height||right.height!==height)throw Error('Wrong output dimensions')
  for(let x=0;x<width;x++)for(let y=0;y<height;y++){
    const o=4*(y*width+x);
    let different=false,wrong=false;
    for(let c=0;c<4;c++){
      const a=left.data[o+c],b=right.data[o+c];
      different ||= a!==b;
      wrong ||= test.data[o+c] !== (x<cut?a:b);
    }
    if(wrong) result.badPixels++;
    if(different)result[x<cut?'changedOnLeft':'changedOnRight']++;
  }
  return result;
},{actual,before,after,cut});
const equalPixels=async(page,actual,expected,step)=>{
  const stats=await compare(page,actual,expected,expected,0);
  assert.equal(stats.badPixels,0,step+' mismatch: '+stats.badPixels);
  return stats;
};
const save=async(h,button,path)=>{
  const [d]=await Promise.all([h.page.waitForEvent('download',{timeout:6000}),h.click(button)]);
  await d.saveAs(path);
  return d.suggestedFilename();
};
const showLayers=async h=>{if(h.mobile){await h.click('#mobile_menu_button');await h.pause(280)}};
const sameState=async(p,previous)=>{
  const state=await readState(p);
  for(let k of Object.keys(state))assert.ok(JSON.stringify(state[k])===JSON.stringify(previous[k]),k+' changed during review');
  return {active:state.active,tool:state.tool,index:state.index,actions:state.history};
};
const keyTo=async(page,id)=>{
  const journey=[];
  for(let i=0;i<25;i++){
    const current=await page.evaluate(()=>document.activeElement.id||document.activeElement.className||document.activeElement.tagName);
    journey.push(current);
    if(current===id)return journey;
    await page.keyboard.press('Tab');
  }
  throw Error('Keyboard failed to reach '+id+' from '+journey.join(','));
};
const key=async(p,k)=>p.keyboard.press(k);
const openByMenu=async(h,path)=>{
  await h.choose(async()=>{
    if(h.mobile)await h.menu('File','Open','Open File');
    else { for(const k of ['Tab','ArrowDown','ArrowDown','ArrowRight','Enter'])await key(h.page,k) }
  },path);
};
async function scenario(open,width){
  const folder=dir+'/'+width;
  fs.mkdirSync(folder,{recursive:true});
  const report={width,checks:[],failures:[],sessions:[]};
  const add=(name,outcome=true)=>{report.checks.push({name,outcome});console.log(width,name,JSON.stringify(outcome))};
  let step='',h;
  const create=async()=>{
    h=await open(width);
    report.sessions.push({viewport:h.viewport,errors:h.errors,outside:h.outside});
    assert.deepEqual(h.viewport,[width,h.height,width,h.height,1,'en-US',h.mobile?1:0]);
  };
  const picture=async name=>h.page.screenshot({path:folder+'/'+name+'.png'});
  const close=async()=>{if(h){await h.ctx.close();h=null}};
  const full=async(mode,expected)=>{
    await h.click('[data-view="'+mode+'"]');
    return equalPixels(h.page,await proofImage(h.page),expected,'full '+mode);
  };
  const fail=async e=>{
    console.log(width,'FAIL',step,e.message.slice(0,600));
    report.failures.push({step,error:e.stack.slice(0,1700)});
    if(h)await picture('failure-'+report.failures.length);
  };
  let before,after,cut,project,latest,portable,native;
  try{
    step='native open';
    await create();
    const {page:p,click,pause,mobile}=h;
    await openByMenu(h,'input/fixtures/harbor-draft.json');
    assert.equal(await p.evaluate(()=>AppConfig.layers.length),2);
    add('Native file picker for layered JSON',mobile?'touch':'keyboard menu');
    before=await snapshot(p);
    const draft=await readState(p);
    await picture('01-loaded');
    step='pin edited draft';
    if(mobile)await click('#proof-pin');
    else{
      add('Tab path to pin',await keyTo(p,'proof-pin'));
      await key(p,'Enter');
    }
    add('Pin leaves editor intact',await sameState(p,draft));
    await picture('02-pinned');
    step='stroke';
    const stroke=await gesture(h,canvas,.12,.25,.93,.25);
    after=await snapshot(p);
    latest=await readState(p);
    assert.ok(after!==before);
    add('Actual brush input',stroke);
    step='drag and modes';
    await click('#proof-review');
    const drag=await gesture(h,'#proof-image',.5,.5,.684,.5);
    const expected=Math.round((drag.to.x-drag.box.x)*240/drag.box.width);
    cut=await proofCut(p);
    assert.equal(cut,expected);
    add('Drag at image coordinates',{drag,cut});
    await picture('03-split');
    if(!mobile){
      assert.equal(await p.evaluate(()=>document.activeElement.id),'proof-divider');
      await key(p,'ArrowLeft');assert.equal(await proofCut(p),cut-1);
      await key(p,'Shift+ArrowRight');assert.equal(await proofCut(p),cut+9);
      await key(p,'Home');assert.equal(await proofCut(p),0);
      await key(p,'End');assert.equal(await proofCut(p),240);
      await key(p,'ArrowLeft');assert.equal(await proofCut(p),239);
      await gesture(h,'#proof-image',239/240,.5,.684,.5);
      assert.equal(await proofCut(p),cut);add('Focused divider keyboard 1/10 px and edges');
    }
    add('Full before includes pre-existing brush layer',await full('before',before));
    await picture('04-before');
    add('Full after includes new stroke',await full('after',after));
    await picture('05-after');
    await click('[data-view="split"]');
    assert.equal(await proofCut(p),cut);
    step='split download';
    const file=folder+'/split.png';
    const pngName=await save(h,'#proof-png',file);
    const px=await compare(p,asPNG(file),before,after,cut);
    assert.equal(px.badPixels,0);
    assert.ok(px.changedOnLeft>0 && px.changedOnRight>0);
    add('Downloaded split matches every pixel',{pngName,...px});
    step='portable download';
    portable=folder+'/portable.json';
    const saveName=await save(h,'#proof-project',portable);
    project=JSON.parse(fs.readFileSync(portable,'utf8'));
    assert.equal(project.comparison.split,cut/240);
    await equalPixels(p,project.comparison.before,before,'saved before');
    assert.equal(project.layers.length,3);
    add('Saved one portable JSON',{saveName,layers:project.layers.map(l=>l.name),active:project.info.layer_active});
    await picture('06-saved');
    step='back, state';
    if(mobile)await click('#proof-back');else await key(p,'Escape');
    await pause();
    add('Back preserves tool, selected layer, native JSON, zoom, undo / redo stack',await sameState(p,latest));
    step='undo and redo';
    if(mobile)await click('#undo_button');else await key(p,'Control+z');
    await pause();
    const undone=await readState(p);
    await click('#proof-review');
    await full('after',before);await full('before',before);await click('#proof-back');await pause();
    add('Undo and review preserve redo',await sameState(p,undone));
    if(mobile)await h.menu('Edit','Redo');else await key(p,'Control+y');
    await pause();
    await click('#proof-review');await full('after',after);await full('before',before);await click('#proof-back');await pause();
    add('Redo restores all pixels');
    step='layer visibility';
    await showLayers(h);
    const top=p.locator('#layers .visibility').first();
    await click(top);await pause();
    await picture('07-hidden-layer');
    await showLayers(h);
    await click('#proof-review');await full('after',before);await full('before',before);await click('#proof-back');
    await showLayers(h);
    await click(top);await pause();
    await showLayers(h);
    await click('#proof-review');await full('after',after);await click('#proof-back');
    add('Hide / show via native eye and compare');
    step='native PNG';
    await h.menu('File','Export');await pause(400);
    await picture('08-native-export');
    assert.ok(await p.locator('#popups input[name="type"]:checked').evaluate(el=>el.value.startsWith('PNG')));
    const filename=await save(h,'#popups [data-id="popup_ok"]',folder+'/native.png');
    const all=await equalPixels(p,asPNG(folder+'/native.png'),after,'native png');
    add('File > Export downloads current full PNG',{filename,...all});
    step='native JSON';
    await h.menu('File','Save As');await pause(200);await picture('09-native-save');
    native=folder+'/native.json';
    const editable=await save(h,'#popups [data-id="popup_ok"]',native);
    const work=JSON.parse(fs.readFileSync(native,'utf8'));
    assert.equal(work.layers.length,3);
    assert.ok(!('comparison' in work));
    add('File > Save As remains plain editable miniPaint JSON',{editable,layers:work.layers.length});
  }catch(e){await fail(e)}
  finally{await close()}
  if(portable && fs.existsSync(portable)){
    try{
      step='fresh browser restore';
      await create();
      const {page:p,click,choose,pause}=h;
      await choose(()=>click('#proof-open'),portable);
      await picture('10-restored');
      const restored=await readState(p);
      assert.equal(restored.active,latest.active);
      await click('#proof-review');
      assert.equal(await proofCut(p),cut);
      await full('before',before);await full('after',after);await click('#proof-back');await pause();
      add('Fresh context restores editable project, Before and exact split',await sameState(p,restored));
      step='new edit after restore';
      await gesture(h,canvas,.08,.68,.90,.68);
      const changed=await snapshot(p);
      assert.notEqual(changed===after,true);
      await click('#proof-review');
      await full('after',changed);await full('before',before);await click('[data-view="split"]');
      await picture('11-resumed-edit');
      const resumedFile=folder+'/resumed.png';
      await save(h,'#proof-png',resumedFile);
      const px=await compare(p,asPNG(resumedFile),before,changed,cut);
      assert.equal(px.badPixels,0);
      add('Fresh edit and second split download',px);
      await save(h,'#proof-project',folder+'/resumed.json');
      add('Re-save restored project');
      step='explicit replacement';
      await click('#proof-replace');await click('#proof-question [value="cancel"]');await pause();
      await full('before',before);
      await click('#proof-replace');await click('#proof-question [value="replace"]');await pause();
      await click('#proof-review');await full('before',changed);
      add('Cancel preserves pin, confirm replaces with current artwork');
    }catch(e){await fail(e)}
    finally{await close()}
  }
  if(native && fs.existsSync(native)){
    try{
      step='native JSON re-open';
      await create();
      await h.choose(()=>h.click('#proof-open'),native);
      const restored=await readState(h.page);
      assert.equal(restored.active,latest.active);
      await equalPixels(h.page,await snapshot(h.page),after,'native reopen');
      add('Native JSON reopens at identical pixels and active layer');
    }catch(e){await fail(e)}
    finally{await close()}
  }
  fs.writeFileSync(folder+'/checks.json',JSON.stringify(report,null,2));
}
if(require.main===module)run(async open=>{await Promise.all([320,390,1440].map(w=>scenario(open,w)))});
module.exports={run,gesture,compare,equalPixels,save,snapshot,readState,sameState,proofCut,proofImage,asPNG,showLayers,keyTo,openByMenu};
