const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load}=require('./actions.cjs')
run(async({open})=>{
 for(let a of aliases.filter(a=>a!='V12'))for(let i of [0,4]){
    let p=await open(a,i)
    say(p.label)
    try{await load(p);await snap(p,'probe-'+p.label)
    if(a==='V01')await go(p,'編輯')
    else if(await p.getByRole('textbox').count()===0)await go(p,/共用展示架/)
    say((await ui(p)).split('\n').filter(l=>!/img| · Y |，X|radio|/u.test('ignore')||/box|刪除|編輯|儲存|取消|放棄|完成巡|編號|修改|返回|heading|座標|備註|名稱|確認|共用展示|spinbutton|定位|地點|儲存|關閉/.test(l)).join('\n'))
    await snap(p,'probe-edit-'+p.label)
    }catch(e){say(e.message)}
    await p.context().close()
 }
}).catch(e=>{console.error(e);process.exitCode=1})
