
globalThis.tour10=async()=>{
 await openfile(btn("Language pack"),state.pack)
 await set(edit(),"Mina")
 await go(btn("閱讀故事"));await data("T10-1",90,true)
 await go(btn("下一件"));await go(btn("閱讀故事"),true);await data("T10-2",80,true)
 await go(btn("下一件"));await data("T10-3",70,true)
 await go(btn("上一件"),true);await data("T10-back",90)
 await ctx.close();({p,ctx}=state.previous)
}
globalThis.switch11=async()=>{
 await importFile(french)
 await data('T11-start',90)
 await getcopy('T11-fr','fr')
 await pick('All',false)
 await fts("guide.hello",true)
 await data('T11-list',60)
 await entry('guide.hello');await data('T11-fr-editor',95,true)
}
globalThis.cost12=ev=>ev.reduce((a,e)=>a+(e.type==="tab"?e.value.n:['tap','native select','key','swipe'].includes(e.type)?1:0),0)
globalThis.why12=async()=>{
 await fresh();await open();await data('T12-original')
 state.pos=events.length
 await pick('Draft',false,true)
 let page=await data('T12-drafts',100,true)
 if(!mob&&alias==='Z20'){await key('Alt+r');await wait(180)}
 else if(['Z13','Z20'].includes(alias)||mob&&alias==='Z27')await go(btn(/^Review/i),true)
 else await entry("guide.hello")
 await wait(155);state.mid=events.length
}
globalThis.loop12=async(i)=>{
 let id=['guide.hello','tour.progress','visit.hint'][i],ref=json(chinese).entries.find(r=>r.key===id)
 await wait(170)
 if(!await edit().isVisible()||await edit().inputValue()!==ref.target){
  await back();await entry(id);await wait(170)
 }
 let T=edit();let source=p.getByRole("blockquote").last()
 let rect=await T.boundingBox(),src=await source.boundingBox({timeout:400}).catch(()=>null)
 if(mob&&rect&&(rect.y+rect.height<1||rect.y>=h)){await gesture(100,h*.77,100,h*.35);rect=await T.boundingBox()}
 let snap=await data('T12-before-'+(i+1),60,true)
 let target=await T.inputValue(),english=await source.innerText({timeout:600}).catch(()=>'')
 let okay=ref.target===target&&english.replace(/\s/g,'')===ref.source.replace(/\s/g,'')
 let assessment={id,source:english,target,rect,src,okay}
 log("check",assessment.id,english,target,okay);record('inspect',assessment)
 if(!okay)throw new Error("請讀取目前原文與譯文再核准")
 await approve()
 await data('T12-after-'+(i+1),55,i===2)
}
globalThis.finish12=async()=>{
 let start=events.slice(state.pos,state.mid),repeat=events.slice(state.mid)
 let total=cost12(start)+cost12(repeat),baseline=mob?8:24
 let res={start,repeat,entry:cost12(start),series:cost12(repeat),total,baseline,saved:baseline-total}
 store(dir+'/T12-cost.json',res);log('T12',alias,w,res.entry,res.series,total,baseline-total)
 await back();await data('T12-left',100)
 await open();await data('T12-reopen',100)
 await getcopy('T12-edited','repeat')
}
globalThis.endSteps=()=>['await tour10()','await switch11()','await why12()','await loop12(0)','await loop12(1)','await loop12(2)','await finish12()']
globalThis.enqueue=(a,i)=>{proc.push("await startCase('"+a+"',"+i+")",...steps(),...endSteps())}
