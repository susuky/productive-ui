const {work,run,file,save,now,read,fs}=require('./driver.cjs')
const execute=async(d,branch)=>{
const {id,m,step,open,shot,press,tab,activate,go,undo,editFields,commit,download,check,reopen,insert,swipe,tap,L,log}=d
step('setup');await open();await shot('01-first');await go();await go();await shot('02-two')
if(m){await tap('#switch');await shot('03-sheet');await swipe(108,440,178);await shot('04-scan')}
await activate('#rows [data-edit="C-006"]');await editFields();await shot('05-editor');await commit();await shot('06-saved')
if(m){await swipe(110,440,191);await shot('07-scan')}
await activate('#rows [data-edit="C-008"]')
if(m){await tap('#position');await L('#position').selectOption({label:'06 · Before LX 3'});await log('native-select','06 · Before LX 3')}
else{await tab('#position');await press('ArrowUp');await press('ArrowUp')}
await shot('08-position');await commit();await shot('09-moved')
await activate('#rows [data-choose="C-006"]');await shot('10-before-GO');await go();await shot('11-natural-H')
step(branch)
if(branch=='source'){await download('original-H');return}
if(branch=='continue')await go();else await undo()
await shot('12-result');step('evidence');await download('post')
}
let [ids,widths]=process.argv.slice(2)
run(async(start,version)=>{for(let id of ids.split(','))for(let w of widths.split(',').map(Number))for(let branch of ['continue','correct'])await work(start,version,id,w,'branches/'+branch,d=>execute(d,branch))
if(ids.includes('original'))await work(start,version,'original',1440,'extra/seed',d=>execute(d,'source'))
})
