export default async function(g){
 const {fs,path}=g;
 await g.startRuntime('before',30360,path.join(g.root,'.artifacts/atlas-design-463/b/source'),path.join(g.root,'.artifacts/atlas-design-463/b/dist'));
 await g.startRuntime('after',30361,path.join(g.artifacts,'source'),path.join(g.artifacts,'dist'));
 const inputRoot=path.join(g.root,'.artifacts/atlas-design-463/handoff/natives'),receipts=[];
 for(const side of ['before','after'])for(const kind of ['complete','active']){
  const name=side+'-'+kind,app=await g.openClient(side,name);await g.login(app,'Atlas467 '+name);
  const file=path.join(inputRoot,kind==='complete'?'40-original-complete.atlas':'441-original-active.atlas');
  const native=await g.readNative(file);const imported=await g.importNative(app,file);receipts.push({side,kind,input:path.relative(g.root,file),native:g.describeNative(native),imported});
  await app.context.storageState({path:path.join(g.artifacts,name+'-storage-private.json')});
 }
 await fs.writeFile(path.join(g.evidence,'native-inputs.json'),JSON.stringify(receipts,null,2));return receipts.map(r=>({side:r.side,kind:r.kind,input:r.input,records:r.native.records,attachments:r.native.attachments.length,imported:r.imported.imported}));
}
