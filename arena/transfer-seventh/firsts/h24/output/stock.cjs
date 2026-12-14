const assert=require('assert/strict'),fs=require('fs');
const {actions,out}=require('./flows.cjs');
require('./host.cjs')(async open=>{
 for(const width of [1440,390,320]){
  const p=await open(width);
  const {state,log,pixels,shot,openFile,drag,toggle}=await actions(p,width);
  try {
   const file=out+'/'+width+'-native.json';
   const expected=JSON.parse(fs.readFileSync(file,'utf8'));
   await openFile(file);
   const loaded=await state('Ordinary miniPaint');
   assert.equal(loaded.layers.length,expected.layers.length);
   assert.equal(loaded.id,expected.info.layer_active);
   const actual=await pixels('stock-current');
   assert.ok(Buffer.from(actual.split(',')[1],'base64').equals(fs.readFileSync(out+'/'+width+'-current.png')));
   await drag('#canvas_minipaint',.24,.14,.25,.91);
   assert.ok((await pixels('stock-painted'))!==actual);
   await shot('stock-edit');
   log('STOCK PASS');
  }catch(error){console.error(error.message.slice(0,300)); await shot('stock-failure');process.exitCode=1}
  finally {await p.context().close()}
 }
}, 'input/product');
