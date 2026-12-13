const fs=require('node:fs'),path=require('node:path'),{isDeepStrictEqual:eq}=require('node:util')
const {viewports}=require('../state.json'),expected=require('../judging-input.json'),root=path.join('review',process.argv[2]||'test')
const west=['branches',1,'stops',1,'books',0,'copies'],east=['branches',0,'stops',0,'books',1,'copies']
const count=(doc,p)=>p.reduce((q,k)=>q?.[k],doc)
for(const a of ['P04','P03']){
 const report=[]
 function examine(sub,filename,n,work=false){
 const rel=sub+'/'+filename+'.json',file=path.join(root,a,rel)
 const actual=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')),expectedDoc=structuredClone(expected)
 if(n!==4){expectedDoc.route='冬日巡迴 📚';expectedDoc.branches[1].stops[1].books[0].copies=n}
 const doc=work?actual.document:actual
 const bookmarkOK=work&&actual.bookmarks?.length===2&&[[west,n===7?'西區留三本':'西區已取一本'],[east,'東區只展示']].every(([p,note])=>actual.bookmarks.some(x=>eq(x.path,p)&&x.note===note))
 const selected=work?(actual.selection??actual.selectedPath):undefined
 const details={file:rel,exactDocument:eq(doc,expectedDoc),onDuty:doc.onDuty,route:doc.route,west:count(doc,west),east:count(doc,east),shelf:doc.branches[1].stops[1].books[0].shelf,extraStops:doc.extraStops,contact:doc.contact}
 if(work)Object.assign(details,{bookmarkOK,selectedWest:eq(selected,west),bookmarks:actual.bookmarks,selected})
 details.passed=details.exactDocument&&(!work||details.bookmarkOK&&details.selectedWest)
 report.push(details)
 }
 for(const [file,n,work]of [['01-original',4],['07-without-east',7],['08-edited',7],['09-work',7,true]])examine('1440x900-send',file,n,work)
 for(const [w,h]of viewports){
 const k=w+'x'+h;examine(k+'-direct','after-correction',7)
 if(k==='320x480'||k==='1440x900')examine(k+'-readd','recreated-work',7,true)
 if(w>800)continue
 examine(k,'11-updated',8,true);examine(k,'12-phone',8)
 examine('1440x900-from-'+k,'12-returned',8);examine('1440x900-from-'+k,'12-rechecked',8)
 }
 fs.writeFileSync(path.join(root,a,'parsed.json'),JSON.stringify(report,null,2)+'\n')
 console.log(a,report.length,report.filter(x=>x.passed).length,'work',report.filter(x=>x.bookmarks).length,report.filter(x=>!x.passed))
}
