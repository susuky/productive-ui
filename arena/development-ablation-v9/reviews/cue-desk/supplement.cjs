const {work,run,file}=require('./driver.cjs')
async function scene(d){
 const {step,open,shot,tap,swipe,go,undo,type,download}=d
 step('place');await open();await tap('#switch');await shot('01-sheet');for(let i=0;i<5;i++)await swipe(110,430,180);await shot('02-future');await tap('#switch');await shot('03-back');await tap('#switch');await shot('04-return');await tap('#locateNext');await shot('05-find')
 step('filter');await type('#query','SND');await shot('06-filter');await tap('#locateNext');await shot('07-reset')
 step('repeat');await tap('#switch');await go();await tap('#switch');await shot('08-recall');await tap('#rows [data-choose="C-001"]');await shot('09-already-called');await go();await shot('10-call');await undo();await shot('11-undo');await download('recalled')
 step('end');await tap('#switch');await type('#query','C-024');await shot('12-last-row');await tap('#rows [data-choose="C-024"]');await shot('13-last');await go();await shot('14-end');await download('last-end');await undo();await shot('15-undo');await tap('#switch');await type('#query','C-003');await tap('#rows [data-choose="C-003"]');await shot('16-chosen');await download('last-undo')
}
async function compat(d){
 const {step,open,shot,go,undo,activate,tab,press,insert,commit,reopen,download}=d
 step('previous-work');await open(file('extra/seed/original-1440/original-H.json'));await shot('01-received');await undo();await shot('02-undo');await go();await shot('03-again');await activate('#liveCue [data-edit="C-007"]',true);await tab('#note');await press('Control+End');await insert(' Rehearsal B');await shot('04-update');await commit();await reopen();await shot('05-reopened');await download('compat','json',false)
}
run(async(start,version)=>{for(let id of ['G12','G47','original']){await work(start,version,id,320,'extra/scene',scene);await work(start,version,id,1440,'extra/compat',compat)}})
