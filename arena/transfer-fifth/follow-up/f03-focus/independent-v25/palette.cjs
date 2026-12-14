const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
const path=require('path'),fs=require('fs');
const dye='#027E77',pink='#EA3472',amber='#D69419',blue='#2242BD',tag='Salt Pin',tag2='Harbor Chalk';
const hex=n=>'[aria-label="Hex color '+n+'"]', swatch=t=>'#palette-dock button[data-color="'+t+'"]';
async function change(s,k,v){await s.act(k);await s.K('Control+a');await s.type(v)}
async function create(s){await s.act('#palette-toggle');await s.act('#palette-new');await change(s,'#palette-name',tag);await change(s,hex(1),dye);await s.act('#palette-add');await change(s,hex(2),pink);await s.act('#palette-add');await change(s,hex(3),amber);await s.shot('palette');await s.act('#palette-save');await s.snap('new')}
async function imp(s,path){let fc=s.p.waitForEvent('filechooser');await s.act('#palette-import');await (await fc).setFiles(path);await s.ui.settle()}
const doMulti=async(s,method)=>{let {Open,act,shot,snap,cycle,dl,K}=s;
await Open();await act('#bay2');await create(s);await act(swatch(pink));await snap('single text');await dl('single');await cycle('single');await act('#silt');await snap('first');
if(method==='multi')await act('#palette-multi');
let opts=method==='shift'?{modifiers:['Shift']}:{};
for(let v of ['pier','cape','bay1','ring','cape','bay3','ring','bay2','cape','pier']){
await act('#'+v,opts);await snap(method+' '+v)
}
await shot('set');await act(swatch(dye));await snap('fill');await shot('filled');await cycle('fill');await dl('fill');await act('#silt',opts);await act('#pier',opts);await snap('plus group');await act(swatch(amber));await snap('amber');await cycle('amber');await dl('amber')
}
;(async()=>{
await run('flow',async s=>{let {act,K,Open,shot,snap,dl,cycle,p,actH,L,V,ui,wh}=s;await Open();await act('#silt');await create(s);let source=await dl('salt','#palette-export');await act(swatch(dye));await snap('apply');await act('#palette-edit');await change(s,'#palette-name',tag2);await change(s,hex(2),blue);await act('[aria-label="Move color 3 up"]');await act('[aria-label="Remove color 1"]');await act('#palette-save');await snap('rename,reorder,recolor,remove');await dl('renamed','#palette-export');await act('#silt');await K('ArrowRight');await snap('move');await act('#palette-edit');await act('#palette-save');await snap('noop');await imp(s,source);await snap('import');await act(swatch(pink));await snap('salmon');await act('#palette-edit');await act('#palette-delete');await shot('delete');if(wh[0]===1440)console.log(await L('button:visible').evaluateAll(es=>es.filter(e=>e.id.startsWith('palette')||e.innerText==='Delete').map(e=>[e.id,e.textContent])));
if(await V('button:text-is("Delete")'))await act('button:text-is("Delete")');await snap('deleted');await dl('end');let c=s.steps.at(-1).h[0]-1;for(let i=1;i<=c;i++)await actH('u','undo '+i);await dl('back');for(let i=1;i<=c;i++)await actH('r','redo '+i);await dl('again','#tool_save');await imp(s,source);await snap('import after delete');await imp(s,source);await snap('same name');await shot('same');await dl('same','#palette-export');let page2=await require('../replay-support/editor.cjs').openEditorPage(p.context());await page2.act('#palette-toggle');write(s.id+'-persist.json',await page2.page.evaluate(require('./use.cjs').basis));await page2.page.close()
});
await run('transfer',async s=>{let {act,K,Open,shot,snap,dl,cycle,p,actH,L,V,ui,wh}=s;await Open();await act('#silt');await act('#palette-toggle');await imp(s,cf('flow'+wh[0]+'-renamed.json'));await snap('import');await act(swatch(blue));await snap('blue');await dl('applied');await act('#silt');await K('ArrowDown');await snap('more');await dl('more','#tool_save')});
for(let method of ['multi','shift'])await run(method,s=>doMulti(s,method));
})()
