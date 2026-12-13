Object.assign(globalThis,{
 importUI:async(s,filename)=>{
 let target
 if(s.q==='Q26')target=btn(s,'Open')
 else if(s.q==='Q28')target=btn(s,'Open workspace or DOT')
 else{await share(s,'import-dialog');target=btn(s,'Import workspace')}
 let [fc]=await Promise.all([s.p.waitForEvent('filechooser',{timeout:3500}),act(s,target)])
 await fc.setFiles(file(filename));await stable(s.p,1000)
 },
 receive:async s=>{
 await importUI(s,s.q+'/1440x900/desktop/handoff.json');let body=await rec(s,'imported',true)
 log(s.code,'received',body.split('\n').filter(l=>/button.*[Cc]opy review|notes|Notes |[Ii]mport|[Cc]onfirm|[Rr]eplace|[Cc]ancel|[Dd]ialog/.test(l)&&l.length<120).slice(-12))
 put(folder(s)+'/received.json',await readView(s))
 if(/dialog/.test(body))return
 await act(s,btn(s,/^Notes/));await delay(380);let notesView=await rec(s,'note-index',true);log(s.code,'notes',notesView.split('\n').filter(l=>/review_access|Cancel|Close|dialog/.test(l)&&l.length<190).slice(-6))
 }
})
for(let a of qs){let s=await direct(a,sizes[1],'receive');await runOne(s,'receive',receive)}
