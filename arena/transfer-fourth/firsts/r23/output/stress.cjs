const {run,key,sample,assert}=require('./common.cjs')
run(async p=>{
 const doc=structuredClone(sample);
 doc.attendees=Array.from({length:1200},(_,i)=>({...sample.attendees[i%14],id:'u'+i,ticket:'HX-'+(10000+i),session:i%2?'晚上':'工作坊',organization:i%2?'A long research and development center':'工作坊會議服務組'}));
 doc.filters.session='all';
 doc.selectedId='u1';
 doc.undo={id:'u4',previous:{checkedIn:false,notes:''}};
 await p.evaluate(([k,s])=>localStorage[k]=JSON.stringify(s),[key,doc]);
 await p.reload();
 const layout=async()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s);
    return {overflow:[...document.querySelectorAll('body,#rows,.row,#scroll,.toolbar,.top,.filters,#history')].filter(e=>e.scrollWidth>e.clientWidth+1).slice(0,3).map(e=>[e.id,e.className,e.scrollWidth,e.clientWidth]),saveBottom:q('#save').getBoundingClientRect().bottom,contentBottom:q('#scroll').getBoundingClientRect().bottom,sideHeight:q('#side').clientHeight,saveScroll:q('#side').scrollHeight};
 });
 for(const [width,height] of [[320,568],[375,667],[390,844],[1024,600]]) {
    await p.setViewportSize({width,height});
    console.log(width,JSON.stringify(await layout()));
 }
 await p.selectOption('#session','晚上');
 await p.fill('#query','hx-10001');
 assert.deepEqual(await p.locator('.row .ticket').allTextContents(),['HX-10001']);
 await p.setViewportSize({width:320,height:568});
 await p.tap('.row .open');
 assert.equal(await p.textContent('#ticket'),'HX-10001');
 await p.tap('#closeEditor');
 console.log('PASS new session, case-insensitive search and opening unique identity among 1200');
}).catch(e=>{console.error(e);process.exitCode=1});
