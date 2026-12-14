const {run,base,origin,fs,path,save,east,west}=require('./common.cjs')
const graph=fs.readFileSync(path.join(base,'judging/graph-review.dot'),'utf8')
run(process.argv[2]||'share-replay',async t=>{
 t.upstream=!!process.env.UPSTREAM;t.report.requests=[]
 await t.init(origin+'/site/index.html',t.upstream?'original':'share')
 await t.dotInput(graph);await t.toGraph();if(!t.upstream){await t.select('east');await t.note(east);await t.select('west');await t.note(west);await t.select('east')}
 await t.engine('neato');await t.shot('01-before')
 await t.act('#share');await t.pause(480);const field=t.loc('#shareurl');await field.waitFor({state:'visible'});await t.shot('02-share')
 const url=t.report.link=await field.inputValue()
 t.event('visible Share field',url);fs.writeFileSync(path.join(t.dir,'original-url.txt'),url)
 if(!t.upstream&&await t.seen('#copy')){await t.act('#copy');await t.pause();await t.shot('03-copy')}
 if(!t.upstream&&await t.seen('#include')){await t.act('#include');t.report.withoutNotes=await field.inputValue();await t.shot('04-alternate')}
 await t.init(url,'link-receiver');await t.pause(300);await t.shot('05-link-receiver')
 if(t.mobile&&!t.upstream)await t.toDot()
 await t.shot('06-link-source')
})
