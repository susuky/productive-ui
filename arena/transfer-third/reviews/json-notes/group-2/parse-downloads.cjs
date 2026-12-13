const fs=require('node:fs'),path=require('node:path'),util=require('node:util');
const group=path.resolve(process.env.RESULTS||__dirname),root=path.resolve(__dirname,'../..');
const json=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const {bookPaths}=json(path.join(root,'review.json')),input=json(path.join(root,'judging-input.json'));
const checks=[];
for(const name of fs.readdirSync(path.join(group,'downloads')).sort()){
 if(!name.endsWith('.json'))continue;
 const file=json(path.join(group,'downloads',name)),work=name.includes('-work-to-'),doc=work?file.document:file;
 const expected=structuredClone(input),west=name.includes('raw-start')?4:/work-to-desktop|raw-final/.test(name)?8:7;
 if(west>4)expected.route='冬日巡迴 📚';expected.branches[1].stops[1].books[0].copies=west;
 const details={file:'downloads/'+name,documentMatches:util.isDeepStrictEqual(doc,expected),onDuty:doc?.onDuty,route:doc?.route,west:doc?.branches?.[1]?.stops?.[1]?.books?.[0],east:doc?.branches?.[0]?.stops?.[0]?.books?.[1],extraStops:doc?.extraStops,contact:doc?.contact};
 if(work){
  const selected=file.selection??file.selectedPath;
  const expectedNotes={west:west===7?'西區留三本':'西區已取一本',east:'東區只展示'};
  const marks=file.bookmarks??[];
  Object.assign(details,{workFormat:file.format,selected,bookmarks:marks,westSelected:util.isDeepStrictEqual(selected,bookPaths.west),
    bookmarksMatch:marks.length===2&&Object.keys(expectedNotes).every(which=>marks.some(m=>util.isDeepStrictEqual(m.path,bookPaths[which])&&m.note===expectedNotes[which]))});
 }
 checks.push(details);
}
fs.writeFileSync(path.join(group,'parsed-downloads.json'),JSON.stringify(checks,null,2)+'\n');
const misses=checks.filter(d=>!d.documentMatches||d.westSelected===false||d.bookmarksMatch===false);
console.log({files:checks.length,raw:checks.filter(c=>!c.bookmarks).length,work:checks.filter(c=>c.bookmarks).length,misses});

