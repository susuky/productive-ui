const V=require('./flow-lib.cjs'),{fs,path,root,spec,order,dot,nd,na,save,run,ctx,open,mobile,by,txt,snap,act,btn,note,sleep,press,loadFile,selectNode,editNote,revised,correction,readNote,status,pick,trace,editor,writeDOT,dl,handoff,format}=V
const dir=process.argv[2]||'matrix',filter=process.argv.slice(3)
async function check(a,w,h){let f=dir+'/'+a+'/'+w+'x'+h+'/',c=await ctx(w,h),t=await ctx(w,h),p=await open(c,a),q=await open(t,a),events=[]
const step=async(k,fn,pg=p)=>{try{let v=await fn();events.push({k,ok:true,v})}catch(e){events.push({k,ok:false,issue:e.message.split('\n')[0]});save(f+k+'-exception.txt',e.stack);await snap(pg,f+k+'-fail')}save(f+'events.json',events)}
try{
 await step('import',async()=>{await loadFile(p,a,root+'/original/exhibit.dot');await selectNode(p,a,'review_design');return status(p,a,f+'selected')})
 await step('relation',async()=>{let label=btn(p,/^(↻ |→ )?Print queue (Design · )?print_queue$/);await press(p,label);await sleep(p);let queue=await status(p,a,f+'queue')
 let s=await p.locator('body').ariaSnapshot(),b=s.split('\n').find(t=>t.includes('button')&&/review_design/.test(t)&&/revise/.test(t))
 if(!b)throw Error('Missing revise')
 await press(p,btn(p,b.split('"')[1]));await sleep(p);return {queue,back:await status(p,a,f+'back')}})
 await step('note',async()=>{if(!/review_design/.test((await p.locator('body').ariaSnapshot()).split('\n').filter(x=>x.includes('[pressed]')).join('')))await pick(p,a,'review_design')
 await editNote(p,a,nd);return status(p,a,f+'saved')})
 await step('export',()=>handoff(p,a,f))
 await step('receive',async()=>{await loadFile(q,a,f+'transfer.json');return status(q,a,f+'received')},q)
 await step('show-DOT',async()=>{if(mobile(q))await press(q,btn(q,/^(Editor|Toggle (DOT )?editor|Show DOT editor)$/).first());await snap(q,f+'editor');let visible=await editor(q).count()>0
 if(mobile(q)&&visible){await txt(q,'digraph').first().tap({timeout:1400}).catch(async()=>{await q.touchscreen.tap(69,122)});await snap(q,f+'editor-tap')}
 return {visible}},q)
 }finally{await c.close();await t.close();console.log(a,w,h,events.map(x=>x.ok?x.v?.note===nd?'exact':x.v?.visible===false?'not-visible':x.k:x.k+' '+x.issue).join(' / '))}}
run(async()=>{for(let a of order){if(filter.length&&!filter.includes(a))continue;for(let i=0;i<5;i+=3)await Promise.all(spec.viewports.slice(i,i+3).map(v=>check(a,...v)))}})

