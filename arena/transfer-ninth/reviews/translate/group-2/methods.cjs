const {fs,path,read,save,now,sizes,launch,view,ui}=require("./env.cjs")
const {Visit,aliases}=require("./visit.cjs")
const actionsFor=u=>{
 const text=t=>u.p.getByText(t,{exact:true}).filter({visible:true}).first(),button=t=>u.p.getByRole('button',{name:t,exact:typeof t==="string"}).filter({visible:true}).first(),loc=s=>u.p.locator(s).filter({visible:true}).first()
 const hit=async(l,opts)=>u.act(typeof l==='string'||l instanceof RegExp?button(l):l,opts),type=(l,s)=>u.fill(typeof l==='string'?loc(l):l,s)
 const around=async l=>{const box=await l.boundingBox();console.log(box,await l.ariaSnapshot())}
 const select=async val=>{let l=loc('select');const i=await l.evaluate((e,val)=>[...e.options].findIndex(x=>x.textContent.trim().startsWith(val)),val);if(await l.evaluate(e=>e.selectedIndex)===i)return;await u.act(l,{field:true});await u.key("Home");for(let j=0;j<i;j++)await u.key('ArrowDown');await u.key('Enter');await u.p.waitForTimeout(180);let target=await l.evaluate(e=>e.selectedOptions[0].textContent);u.note("select",target);if(!target.includes(val))throw Error("select mismatch "+val+' vs '+target)}
 return {select,text,button,loc,hit,type,around}
}

const actions={for:actionsFor,Z21:(u)=>{
 const {select,hit,type,button,loc}=actions.for(u),find=(key)=>u.p.locator('button').filter({hasText:key}).filter({visible:true}).first(),search=key=>type('input[type=search]',key),edit=key=>hit(find(key)),translate=s=>type('textarea',s),approve=()=>u.mobile?hit(/^Approve\b/i):u.key("Control+Enter"),draft=()=>u.mobile?hit(/^Save draft/i):u.key("Control+s"),cancel=()=>u.mobile?hit(/^Cancel\b/i):u.key('Escape')
 const pick=async(key,filter="All",q=key)=>{await select(filter);await search(q);await edit(key)}
 const step=async n=>{
 if(n===1){await u.capture(1,"observed","首次已載入 Beacon House 繁中目錄。",700)}
 if(n===2){await pick('guide.hello','Draft','Welcome');await translate('午安！');await approve();await u.capture(2,"observed","從草稿以 Welcome 找到問候，輸入午安！後嘗試核准。")}
 if(n===3){if(await loc('textarea').isVisible()){await translate('午安，{guest}！');await approve();}await pick('card.title');await translate('冬港明信片');await draft();await pick('card.title','Draft');await approve();await pick('tour.progress','Draft');await translate('共 {total} 站，目前第 {index} 站');await u.capture(3,'observed','問候與明信片已核准，進度變數已換序、核准前。')}
 if(n===4){await approve();await pick('card.title');await hit(/^Clear\b/);await u.p.waitForTimeout(180);if(await loc('textarea').isVisible())await draft();await hit(/^Undo\b/);await pick('guide.title');await translate('temporary');await cancel();await u.p.waitForTimeout(200);await u.reopen();await u.capture(4,'observed','核准進度，清除明信片並復原，取消館名改動，同工作階段重開。',1400)}
 }
 return {step,select,hit,type,button,loc,search,edit,translate,approve,draft,cancel,pick}
},
Z36:(u)=>{
 const {select,hit,type,button,loc}=actions.for(u),find=(key)=>u.p.locator('button').filter({hasText:key}).filter({visible:true}).first(),search=key=>type('input[type=search]',key),edit=key=>hit(/^Edit\b/),translate=s=>type('textarea',s),approve=()=>hit(/^Approve\b/i),draft=()=>hit(/^Save draft/i),cancel=()=>hit(/^Cancel\b/i)
 const pick=async(key,filter="All statuses",q=key)=>{await select(filter);await search(q);await edit(key)}
 const step=async n=>{
 if(n===1){await u.capture(1,"observed","首次已載入 Beacon House 繁中目錄。",700)}
 if(n===2){await pick('guide.hello','Draft','Welcome');await translate('午安！');await approve();await u.capture(2,"observed","從草稿以 Welcome 找到問候，輸入午安！後嘗試核准。")}
 if(n===3){if(await loc('textarea').isVisible()){await translate('午安，{guest}！');await approve();}await pick('card.title');await translate('冬港明信片');await draft();await pick('card.title','Draft');await approve();await pick('tour.progress','Draft');await translate('共 {total} 站，目前第 {index} 站');await u.capture(3,'observed','問候與明信片已核准，進度變數已換序、核准前。')}
 if(n===4){await approve();await pick('card.title');await hit(/^Clear\b/);await u.p.waitForTimeout(180);if(await loc('textarea').isVisible())await draft();await hit(/^Undo\b/);await pick('guide.title');await translate('temporary');await cancel();await u.p.waitForTimeout(200);await u.reopen();await u.capture(4,'observed','核准進度，清除明信片並復原，取消館名改動，同工作階段重開。',1400)}
 }
 return {step,select,hit,type,button,loc,search,edit,translate,approve,draft,cancel,pick}
},
Z16:(u)=>{
 const {select,hit,type,button,loc}=actions.for(u),find=(key)=>u.p.locator('button').filter({hasText:key}).filter({visible:true}).first(),search=key=>type('input[type=search]',key),edit=key=>hit(find(key)),translate=s=>type('textarea',s),approve=()=>u.mobile?hit(/^Approve\b/i):u.key("Control+Enter"),draft=()=>u.mobile?hit(/^Save draft/i):u.key("Control+s"),cancel=()=>u.mobile?hit(/^Cancel\b/i):u.key('Escape')
 const pick=async(key,filter="All",q=key)=>{if(u.mobile&&await button(/^List/).isVisible())await hit(/^List/);await select(filter);await search(q);await edit(key)}
 const step=async n=>{
 if(n===1){await u.capture(1,"observed","首次已載入 Beacon House 繁中目錄。",700)}
 if(n===2){await pick('guide.hello','Draft','Welcome');await translate('午安！');await approve();await u.capture(2,"observed","從草稿以 Welcome 找到問候，輸入午安！後嘗試核准。")}
 if(n===3){if(await loc('textarea').isVisible()){await translate('午安，{guest}！');await approve();}await pick('card.title');await translate('冬港明信片');await draft();await pick('card.title','Draft');await approve();await pick('tour.progress','Draft');await translate('共 {total} 站，目前第 {index} 站');await u.capture(3,'observed','問候與明信片已核准，進度變數已換序、核准前。')}
 if(n===4){await approve();await pick('card.title');await hit(/^Clear\b/);await u.p.waitForTimeout(180);await hit(/^Undo\b/);await pick('guide.title');await translate('temporary');await cancel();await u.p.waitForTimeout(200);await u.reopen();await u.capture(4,'observed','核准進度，清除明信片並復原，取消館名改動，同工作階段重開。',1400)}
 }
 return {step,select,hit,type,button,loc,search,edit,translate,approve,draft,cancel,pick}
},
Z12:(u)=>{
 const {select,hit,type,button,loc}=actions.for(u),find=(key)=>u.p.locator('button').filter({hasText:key}).filter({visible:true}).first(),search=key=>type('input[type=search]',key),edit=key=>hit(find(key)),translate=s=>type('textarea',s),approve=()=>u.mobile?hit(/^Approve\b/i):u.key("Control+Enter"),draft=()=>u.mobile?hit(/^Save draft/i):u.key("Control+s"),cancel=()=>u.mobile?hit(/cancel|discard/i):u.key('Escape')
 const pick=async(key,filter="All",q=key)=>{if(u.mobile&&await button(/list|^Translations$|^back/i).isVisible())await hit(/list|^Translations$|^back/i);await select(filter);await search(q);await edit(key)}
 const step=async n=>{
 if(n===1){await u.capture(1,"observed","首次已載入 Beacon House 繁中目錄。",700)}
 if(n===2){await pick('guide.hello','Draft','Welcome');await translate('午安！');await approve();await u.capture(2,"observed","從草稿以 Welcome 找到問候，輸入午安！後嘗試核准。")}
 if(n===3){if(await loc('textarea').isVisible()){await translate('午安，{guest}！');await approve();}await pick('card.title');await translate('冬港明信片');await draft();await pick('card.title','Draft');await approve();await pick('tour.progress','Draft');await translate('共 {total} 站，目前第 {index} 站');await u.capture(3,'observed','問候與明信片已核准，進度變數已換序、核准前。')}
 if(n===4){await approve();await pick('card.title');await hit(/^Clear\b/);await u.p.waitForTimeout(180);await hit(/^Undo\b/);await pick('guide.title');await translate('temporary');await cancel();await u.p.waitForTimeout(200);await u.reopen();await u.capture(4,'observed','核准進度，清除明信片並復原，取消館名改動，同工作階段重開。',1400)}
 }
 return {step,select,hit,type,button,loc,search,edit,translate,approve,draft,cancel,pick}
}}
module.exports={fs,path,read,save,now,sizes,launch,view,ui,Visit,aliases,actions}
