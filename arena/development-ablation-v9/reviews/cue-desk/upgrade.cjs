const {run,work,file,fs,now,save}=require('./upgrade-driver.cjs')
save('upgrade-intent.json',{at:now(),plan:'upgrade-plan.md'})
run(async(start,version,serve)=>{for(let id of ['G12','G47','original']){
serve('original')
await work(start,version,id,1440,'extra/upgrade',async d=>{
 const {step,open,shot,go,undo,activate,tab,press,insert,commit,reopen,download,aria,key,events}=d
 step('original');await open(file('extra/seed/original-1440/original-H.json'));await go()
 await activate('#liveCue [data-edit="C-009"]',true);await tab('#note');await press('Control+End');await press('Space');await press('g');await commit();await shot('01-original');fs.writeFileSync(file(key+'/before.txt'),await aria());await download('before')
 step('same URL re-open');serve(id);events.push({at:now(),sameURLNowServing:id});await reopen();await shot('02-after');fs.writeFileSync(file(key+'/after.txt'),await aria());await download('after','json',false)
 step('Undo last edit');await undo(false);await shot('03-undo');await download('undo')
 step('check keyboard');await press('/');await tab('#rows');await press('PageDown');await shot('04-list')
})}})
