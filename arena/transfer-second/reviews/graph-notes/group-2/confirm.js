Object.assign(globalThis,{
 confirmUI:async s=>{let b=btn(s,'Replace workspace');if(await b.count()){await act(s,b);await delay(850)}},
 phoneCorrect:async s=>{
   if(['Q11','Q31'].includes(s.q)){await confirmUI(s);await rec(s,'confirmed',true);put(folder(s)+'/confirmed.json',await readView(s));await act(s,btn(s,/^Notes/));await delay(350);let ar=await rec(s,'note-index',true);log(s.q,ar.split('\n').filter(l=>/review_access|Cancel|Close|dialog/.test(l)&&l.length<190).slice(-7))}
   await act(s,btn(s,/review_access.*(Access review|保留)/i).first());await delay(480);await rec(s,'reading-access',true)
   log(s.q,'access actual',await noteValue(s))
   if(s.q==='Q11')await act(s,btn(s,/Edit note on review_access/))
   await box(s).tap();await box(s).fill(notes.review_access+'\n手機更正 · 03');await delay(330)
   if(s.q!=='Q31')await act(s,btn(s,s.q==='Q11'?'Save changes':'Save note'))
   await delay(1000);await rec(s,'corrected',true);await share(s,'share-corrected');await exportWork(s,'corrected');await closeShare(s)
 }
})
for(let a of qs)await runOne(all[a+'receive'],'phone-correct',phoneCorrect)
