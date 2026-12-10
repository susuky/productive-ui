export default async g=>{
 const disk=g.execFileSync('df',['-P','/'],{encoding:'utf8'});
 const usage=Number(disk.trim().split('\n').at(-1).split(/\s+/)[4].replace('%',''));
 await g.fs.writeFile(g.path.join(g.evidence,'initial-disk.txt'),disk);
 if(usage>=80)throw new Error('Root disk is '+usage+'%; startup stopped before children.');
 const input=g.path.join(g.root,'evidence/v08/actual-refinement-428/natives/00-complete-input.atlas');
 await g.fs.mkdir(g.path.join(g.evidence,'inputs'),{recursive:true});
 await g.fs.copyFile(input,g.path.join(g.evidence,'inputs/00-complete-input.atlas'));
 await g.child('xvfb','Xvfb',[g.display,'-screen','0','1600x1200x24','-ac','-nolisten','tcp']);
 await new Promise(r=>setTimeout(r,500));
 const app=await g.startApp('source',29300);
 const snap=await g.capture('00-signin',g.source.page);
 return {disk,app,accessKeys:Object.keys(g.source.access),capture:snap.image,fields:snap.state.fields};
};