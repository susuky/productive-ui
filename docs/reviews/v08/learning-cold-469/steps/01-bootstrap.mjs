export default async function(g){
 const mode=process.env.LEARNING469_MODE||'after',source=g.path.join(g.root,'.artifacts/atlas-design-463/b/source'),dist=g.path.join(g.root,'.artifacts/atlas-design-463/b/dist');
 await g.startRuntime('replay',30469,source,dist);
 const inputBase=g.path.join(g.root,'.artifacts/atlas-design-463/natives'),inputs=[
 ['recipient-main','recipient-main-after-continuation.atlas'],
 ['b-custom-complete','b-custom-complete-custom-layout-before.atlas']
 ],results=[];
 for(const[name,file]of inputs){
  const app=await g.openClient('replay',name);await g.login(app,'Learning469'+mode+name.replaceAll('-',''));
  const input=g.path.join(inputBase,file),native=await g.readNative(input);
  await g.importNative(app,input);await app.page.reload({waitUntil:'networkidle'});
  results.push({name,input:g.path.relative(g.root,input),recordCount:native.manifest.recordCount,inputBytes:(await g.fs.stat(input)).size});
 }
 return {mode,port:30469,display:g.display,source:g.path.relative(g.root,source),dist:g.path.relative(g.root,dist),inputs:results,disk:g.checkDisk()};
}
