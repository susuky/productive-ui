export default async g=>{
 const input=await g.fs.readFile(g.path.join(g.evidence,'inputs/00-complete-input.atlas'));const o=input.indexOf(10)+1;const length=input.readUInt32LE(o);g.originalManifest=JSON.parse(input.subarray(o+4,o+4+length).toString('utf8'));g.originalPayloadOffset=o+4+length;
 await g.fs.writeFile(g.path.join(g.evidence,'inputs/00-manifest.json'),JSON.stringify(g.originalManifest,null,2));
 const p=g.source.page;await p.setViewportSize({width:1440,height:1000});await p.getByRole('link',{name:'Data and settings',exact:true}).click();await p.waitForTimeout(200);
 await g.fs.mkdir(g.path.join(g.evidence,'natives'),{recursive:true});
 await p.getByRole('button',{name:'Download current backup',exact:true}).click();await p.waitForTimeout(500);
 const desktop=await g.desktop('24-source-native-save-dialog');
 return {image:desktop,manifest:g.originalManifest,payloadOffset:g.originalPayloadOffset,payloadStart:input.subarray(g.originalPayloadOffset,g.originalPayloadOffset+100).toString('utf8'),page:await p.locator('main').innerText()};
};