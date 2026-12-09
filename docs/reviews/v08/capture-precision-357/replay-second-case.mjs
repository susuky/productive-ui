const root='/home/nvidia/ping/productive-ui';
const evidence=root+'/evidence/v08/capture-precision-357';
const original=root+'/evidence/v08/atlas-cold-354/phase2-active-editor-capture/screen.html';
const raw=fs.readFileSync(original,'utf8');
const match=raw.match(/<script[^>]*id=["']pui-capture-state["'][^>]*>([\s\S]*?)<\/script>/);
if(!match)throw Error('Original sampled state missing');
const expected=JSON.parse(match[1]);
const p=await launch('precision357b',{width:expected.window.width,height:expected.window.height},expected.window.touch,true);
async function verifier(filename){
 const code=fs.readFileSync(filename,'utf8')+'\nexport {verifyPresentation};\n';
 return (await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).verifyPresentation;
}
const before=await(await verifier(root+'/docs/reviews/v08/skill-evolution-352/after/scripts/capture-design.mjs'))(p,original,expected);
const after=await(await verifier(root+'/docs/reviews/v08/capture-precision-357/after/scripts/capture-design.mjs'))(p,original,expected);
fs.writeFileSync(evidence+'/same-original354-before-after.json',JSON.stringify({input:original,expected,before,after,sourceBytesUnchanged:raw===fs.readFileSync(original,'utf8')},null,2));
const preview=await contexts.precision357b.newPage();
await preview.goto('file://'+original);
await preview.waitForFunction(()=>window.__puiCaptureReplay?.status==='replayed');
await preview.screenshot({path:evidence+'/original354-replayed-offline.png',fullPage:true});
const result={before:before.status,beforeDifferences:before.differences,after:after.status,actionableDifferences:after.differences,geometryRoundingDifferences:after.geometryRoundingDifferences,offline:await preview.evaluate(()=>!navigator.onLine),sourceBytesUnchanged:raw===fs.readFileSync(original,'utf8')};
fs.writeFileSync(evidence+'/second-case-benchmark.json',JSON.stringify(result,null,2));
await close('precision357b');
return result;
