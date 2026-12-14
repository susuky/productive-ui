const actionsFor=u=>{
 const text=t=>u.p.getByText(t,{exact:true}).filter({visible:true}).first(),button=t=>u.p.getByRole('button',{name:t,exact:typeof t==="string"}).filter({visible:true}).first(),loc=s=>u.p.locator(s).filter({visible:true}).first()
 const hit=async(l,opts)=>u.act(typeof l==='string'||l instanceof RegExp?button(l):l,opts),type=(l,s)=>u.fill(typeof l==='string'?loc(l):l,s)
 const around=async l=>{const box=await l.boundingBox();console.log(box,await l.ariaSnapshot())}
 const select=async val=>{let l=loc('select');await u.act(l,{field:true});await u.key(val[0]);await u.key('Enter');await u.p.waitForTimeout(180);let target=await l.evaluate(e=>e.selectedOptions[0].textContent);u.note("select",target);if(!target.includes(val))throw Error("select mismatch "+val+' vs '+target)}
 return {select,text,button,loc,hit,type,around}
}

actions.for=actionsFor;const {select,hit,type,button}=actionsFor(u);await u.capture(1,"observed","首次即見 Beacon House 繁中 20 筆、12 已核准。",500);await select("Draft");await type('input[type=search]','Welcome');await hit('Edit guide.hello');await u.dump();await type('textarea','午安！');if(await button(/^Approve\b/i).isEnabled({timeout:700}))await hit(/^Approve\b/i);await u.capture(2,'observed','草稿中搜尋 Welcome，輸入午安！後嘗試核准。');await u.dump()
