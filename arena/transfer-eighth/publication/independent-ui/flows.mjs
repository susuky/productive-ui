import {run,tick,product} from './common.mjs'
import {eyes} from './hands.mjs'
const [wave,...ids]=process.argv.slice(2)
const fixtures=id=>product(id).replace('index.html','#fixtures/workshop.sqlite')
async function cue(r,id){
 const {touch,act,enter,input,press,observe,check,download,upload}=r
 const path=product(id)
 const findCue=async label=>{
 const d=await observe(label,{},['reopened','receiver-edited'].includes(label))
 return d.text.split(/FOLLOWING|Following/)[0]
 }
 const edit=async(text,back=false)=>{
 await act(touch?'#editNext':'#liveCue .edit','activate',back)
 if(touch){
 const box=await r.p.locator('#note').boundingBox()
 r.record('tap note lower right',{box})
 await r.p.locator('#note').tap({position:{x:box.width-10,y:box.height-8}})
 r.record('text input',{s:'#note',text});await r.p.keyboard.insertText(text)
 }else await input('#note',text,'end')
 await act('#editor button[type=submit]')
 }
 const go=async()=>{if(touch)await act('#go');else{await press('g');await tick(160)}}
 const undo=async()=>act('#undo','activate',true)
 const files=async()=>{if(touch)await act('#fileButton')}
 const getJson=async file=>{await files();return download(touch?'#download':'[data-file=json]:visible',file,true)}
 await enter(path);check((await findCue('sample')).includes('House doors open'),'C-001 at start')
 await edit('\nGO after chime '+id)
 check((await findCue('correction')).includes('GO after chime'),'note edited without calling cue')
 await go();check((await findCue('called')).includes('Five-minute call'),'second cue current')
 await undo();check((await findCue('undo')).includes('GO after chime'),'Undo restores first cue with correction')
 await go();await enter(path)
 check((await findCue('reopened')).includes('Five-minute call'),'reopened at second cue')
 const out=await getJson('show.json')
 await files();await download(touch?'#csv':'[data-file=csv]:visible','sheet.csv')
 await enter(path,true);check(!(await findCue('new-browser')).includes('GO after chime'),'clean browser')
 await files();await upload(touch?'#open':'[data-file=open]:visible',out)
 check((await findCue('received')).includes('Five-minute call'),'received at second cue')
 await undo();check((await findCue('undo-imported-call')).includes('GO after chime'),'imported history works')
 await edit('\nSecond desk',true)
 check((await findCue('receiver-edited')).includes('Second desk'),'receiver edited')
 await go();await go();check((await findCue('continued')).includes('Stage manager says places'),'third cue current')
 await getJson('continued.json')
}
async function loans(r,id){
 const {act,enter,observe,check,download,upload}=r
 const path=product(id),a='button[aria-label^="Return "][aria-label*="T-016"]',b='button[aria-label^="Return "][aria-label*="T-020"]'
 const state=async(label,av,bv,screen=false)=>{
 const out=[await r.p.locator(a).isVisible(),await r.p.locator(b).isVisible()]
 await observe(label,{returnable:out},screen)
 check(out[0]===av&&out[1]===bv,label+' T-016, T-020 return availability')
 }
 await enter(path);await state('sample',true,true)
 await act(a);await state('partial',false,true)
 await act('#undo','activate',true);await state('undo',true,true)
 await act(a);await enter(path);await state('reopened',false,true,true)
 await act('#filesButton');const out=await download('#exportWork','library.json')
 await download('#exportRows','items.csv')
 await enter(path,true);await state('new-browser',true,true)
 await act('#filesButton');await upload('#importWork',out);await state('received',false,true)
 await act('#undo','activate',true);await state('undo-received',true,true)
 await act(b);await state('receiver-edited',true,false,true)
 await act('#filesButton','activate',true);await download('#exportWork','continued.json')
}

await run(async(b,base)=>{
 await Promise.all(ids.map(async id=>{
 const r=eyes(b,base,id+'-'+wave,Number(id.slice(1))>20?320:1440)
 try{
 if(['i01','i25'].includes(id))await cue(r,id)
 else if(['i02','i26'].includes(id))await loans(r,id)
 else await sql(r,id)
 r.record('finished');console.log('finished',id)
 }catch(e){await r.fail(e)}finally{await r.close()}
 }))
})

async function sql(r,id){
 const {touch,act,enter,input,press,observe,check,download,upload}=r
 const path=product(id)
 const text=async s=>(await r.p.locator(s).innerText()).trim()
 const snapshot=async(label,png=false)=>observe(label,{sql:await text('#editor'),queryResult:await text('#result'),status:await text('#status')},png)
 const person='Guest '+id,write="UPDATE people SET name='"+person+"' WHERE person_id=8;",read="SELECT name FROM people WHERE person_id=8;",next="SELECT count(*) AS total FROM people WHERE name='"+person+"';"
 const naming=async(label,comment,clear=false)=>{
 await input('#query-name',label);await input('#query-note',comment)
 if(touch&&clear)await act('#copy')
 await act('#submit-query')
 }
 const create=async(label,comment,query)=>{
 if(touch){await act('#query-menu');await act('#duplicate')}else await act('#new-query','activate',true)
 await naming(label,comment,true)
 check(!(await text('#editor')),'blank native editor')
 await input('#editor',query);check((await text('#editor'))===query,'native SQL input')
 }
 const execute=async label=>{
 if(touch)await act('#execute')
 else{await act('#editor','input');await press('Control+Enter')}
 await tick(230)
 return snapshot(label,['receiver-ran','receiver-edited'].includes(label))
 }
 const files=async()=>act(touch?'#files':'#workspace','activate',true)
 const getJson=async name=>{await files();return download('#export-workspace',name)}
 const getSql=async name=>{if(touch)await act('#query-menu');return download(touch?'#download-sql':'#download',name)}
 await enter(fixtures(id));await r.p.locator('#result').getByText('eli@lantern.example').waitFor()
 await snapshot('sample')
 await act('#save-query','activate',true);await naming('Original people','Native initial selection')
 await create('Change name','Workshop guest',write)
 await execute('changed-data')
 await create('Roster lookup','Handoff\nInés',read)
 const before=await execute('looked-up')
 check(before.queryResult.includes(person),'write reflected in query')
 if(touch){await act('#query-menu');await act('#delete-query')}else{await act('#edit-query','activate',true);await act('#remove-query')}
 check((await snapshot('removed')).sql!==read,'removed active query')
 await act(touch?'#undo':'#undo-remove')
 check((await snapshot('undo')).sql===read,'undo restored query')
 await tick(380);await enter(path)
 check((await snapshot('reopened',true)).sql===read,'reopened chosen query')
 check((await execute('reopened-execution')).queryResult.includes(person),'committed data retained')
 const out=await getJson('workspace.json');await getSql('query.sql')
 await enter(path,true)
 check((await snapshot('new-browser')).sql==='','clean editor')
 await files();await upload('#import-workspace',out)
 check((await snapshot('received')).sql===read,'selected query imported')
 check((await execute('receiver-ran')).queryResult.includes(person),'receiver queried committed data')
 await create('Receiver count','Checked',next)
 check((await execute('receiver-edited')).queryResult.includes('1'),'new query executed in receiver')
 await getJson('continued.json');await getSql('continued.sql')
}

