const {actions,out}=require('./flows.cjs'),fs=require('fs'),assert=require('assert/strict');
require('./host.cjs')(async open=>{
 for(const [src,dest] of [[320,1440],[1440,320],[320,390]]){
  const p=await open(dest);
  try{
   const a=await actions(p,dest);
   const read=label=>'data:image/png;base64,'+fs.readFileSync('output/extra/'+src+'-alternate-'+label+'.png').toString('base64');
   const json='output/extra/'+src+'-alternate-portable.json';
   const imported=JSON.parse(fs.readFileSync(json,'utf8'));
   await a.openFile(json);
   const start=await a.state('Reopened on another screen size');
   assert.equal(start.id,imported.info.layer_active);
   await a.checkReview('cross',read('initial'),read('edited'));
   await a.drag('#canvas_minipaint',.32,.08,.52,.88);
   assert.ok(await a.pixels('cross-new')!==read('edited'));
   await a.checkReview('cross-edit',read('initial'));
   await a.act('#proof-access');
   assert.equal(Number(await p.locator('#proof-slider').getAttribute('aria-valuenow')), Math.round(imported.info.width*imported.comparison.split));
   console.log(src,'to',dest,'CROSS PASS');
  }catch(err){console.error(err.message.slice(0,550), err.stack.split('\n').slice(-4)); await p.screenshot({path:out+'/'+dest+'-cross-failed.png'});process.exitCode=1}
  finally{await p.context().close()}
 }
});
