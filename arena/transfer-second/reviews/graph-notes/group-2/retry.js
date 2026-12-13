let retry=eval('('+phoneCorrect.toString().replace("if(['Q11','Q31'].includes(s.q))","if(false)").replace("btn(s,/review_access.*(Access review|保留)/i).first()","s.p.getByRole('dialog').getByRole('button',{name:/review_access/})")+')');await runOne(all.Q11receive,'phone-correct-fix',retry)
Object.assign(globalThis,{
 smaller:async s=>{
 await importUI(s,s.q+'/1440x900/desktop/handoff.json')
 await confirmUI(s);let a=await rec(s,'imported',true);put(folder(s)+'/received.json',await readView(s))
 log(s.code,s.w,s.h,a.split('\n').filter(l=>/button.*[Cc]opy review|Notes 2|[Cc]onfirm|[Rr]eplace|[Cc]ancel|[Dd]ialog/.test(l)&&l.length<120).slice(-6))
 await s.ctx.close()
 }
})
for(let size of sizes.slice(2))for(let a of qs){let s=await direct(a,size,'receive-other');await runOne(s,'small-import',smaller)}
