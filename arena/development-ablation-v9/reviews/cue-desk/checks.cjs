const {work,run,file,save,now,read,fs}=require('./driver.cjs')
async function desktop(d){
const {L,step,open,shot,press,tab,activate,go,undo,editFields,commit,download,check,reopen,insert}=d
step('CQ01');await open();await shot('01-first');await press('/');await tab('#rows')
for(let i=1;i<=3;i++){await press('PageDown');await shot('01-page'+i)}
await press('Home');await shot('01-back')
step('CQ02');await go();await shot('02-one');await go();await shot('02-two');await undo();await shot('02-undo');await go();await shot('02-redo')
step('CQ03');await press('/');await insert('SND');await shot('03-sound');await press('Escape');await shot('03-all')
step('CQ04');await activate('#rows [data-edit="C-006"]');await editFields();await shot('04-edited');await commit();await shot('04-committed')
await activate('#rows [data-edit="C-006"]');await shot('04-inspect');await press('Escape')
step('CQ05');await activate('#rows [data-edit="C-008"]');await tab('#position');await press('ArrowUp');await press('ArrowUp');await shot('05-position');await commit();await shot('05-moved')
step('CQ06');await activate('#rows [data-choose="C-006"]');await shot('06-jump');await go();await shot('06-H')
step('CQ07');await reopen();await shot('07-reopened');await undo(false);await shot('07-undo');await go();await shot('07-H')
step('CQ08');await press('/');await tab('#dept');await press('ArrowDown');await shot('08-filter');let out=await download('08-H');await shot('08-download')
step('CQ09');await download('09-sheet','csv',false);await shot('09-download')
step('CQ10');await open(out);await shot('10-received');await undo();await shot('10-undo');await go();await shot('10-one');await go();await shot('10-two')
await activate('#liveCue [data-edit="C-009"]',true);await tab('#note');await press('Control+End');await press('Space');await shot('10-space');await press('g');await shot('10-g');await commit();await shot('10-saved');await reopen();await shot('10-reopened');await download('10-final','json',false)
}
async function phone(d){
const {m,w,h,L,step,open,shot,press,tab,activate,go,undo,editFields,commit,download,check,reopen,insert,swipe,tap}=d
step(w===390?'CQ11':'CQ12');await open();await shot('first');await go();await shot('one');await go();await shot('two');await undo();await shot('undo')
await tap('#switch');await shot('sheet');await swipe(108,h-42,178);await shot('scan-1')
if(w===320){await swipe(110,h-42,190);await shot('scan-2')}
await tap('#rows [data-edit="C-006"]');await editFields(false);await shot('editor');await commit();await shot('saved')
await tap('#rows [data-choose="C-006"]');await shot('jump');await go();await shot('called');let out=await download('called')
await open(out);await shot('received');await go();await shot('continued');await download('continued')
}
let [ids,widths]=process.argv.slice(2)
run(async(start,version)=>{for(let id of ids.split(','))for(let w of widths.split(',').map(Number))await work(start,version,id,w,'core',w===1440?desktop:phone)})
