actions.Z36=(u)=>{
 const {select,hit,type,button,loc}=actions.for(u),find=(key)=>u.p.locator('button').filter({hasText:key}).filter({visible:true}).first(),search=key=>type('input[type=search]',key),edit=key=>hit(/^Edit\b/),translate=s=>type('textarea',s),approve=()=>hit(/^Approve\b/i),draft=()=>hit(/^Save draft/i),cancel=()=>hit(/^Cancel\b/i)
 const pick=async(key,filter="All statuses",q=key)=>{await select(filter);await search(q);await edit(key)}
 const step=async n=>{
 if(n===1){await u.capture(1,"observed","首次已載入 Beacon House 繁中目錄。",700)}
 if(n===2){await pick('guide.hello','Draft','Welcome');await translate('午安！');await approve();await u.capture(2,"observed","從草稿以 Welcome 找到問候，輸入午安！後嘗試核准。")}
 if(n===3){if(await loc('textarea').isVisible()){await translate('午安，{guest}！');await approve();}await pick('card.title');await translate('冬港明信片');await draft();await pick('card.title','Draft');await approve();await pick('tour.progress','Draft');await translate('共 {total} 站，目前第 {index} 站');await u.capture(3,'observed','問候與明信片已核准，進度變數已換序、核准前。')}
 if(n===4){await approve();await pick('card.title');await hit(/^Clear\b/);await u.p.waitForTimeout(180);if(await loc('textarea').isVisible())await draft();await hit(/^Undo\b/);await pick('guide.title');await translate('temporary');await cancel();await u.p.waitForTimeout(200);await u.reopen();await u.capture(4,'observed','核准進度，清除明信片並復原，取消館名改動，同工作階段重開。',1400)}
 }
 return {step,select,hit,type,button,loc,search,edit,translate,approve,draft,cancel,pick}
};let a=actions.Z36(u);await a.step(1);await a.step(2);await u.dump();await a.step(3);await a.step(4);await next();await actions.finish()
