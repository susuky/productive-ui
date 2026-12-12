const {withUI,save,read,dst,sample}=require('./fixture.cjs')
const tag=process.argv[2]||'build'
const shapes=[['Parallelogram',35,'7 × 5',[27.5,7.5]],['Triangle',24,'8 × 3',[18,6]],['Trapezoid',24,'6 × 4',[22,1,1]]]
withUI(tag,async({start,check,attempt})=>{
 for(const [i,[name,total,formula,areas]] of shapes.entries())await attempt(name,async()=>{
  const w=[1440,390,320][i], n=tag+'-'+i
  const x=await start('g',w)
  const {ctx,p,role,key,at,grid,shot,btn,dl,wait,reopen,txt}=x
  const board=role('application','Cut and move grid')
  const guess=role('textbox',/original area/)
  const note=role('textbox',/How do you know/)
  const brief=async stage=>{const s=await shot(n+'-'+stage);console.log(stage,s.text.slice(158,383).replaceAll('\n',' ')); return s}
  if(i)await role('combobox','Choose shape').selectOption({label:name})
  await brief('start')
  await at(guess);await guess.fill('39');await at('Check');await wait(500);await brief('wrong')
  await at(guess);await guess.fill(String(total));await at('Check');await wait(500);await brief('predicted')
  await at('Hint');await brief('hint')
  if(i===0){
   await board.focus();await key('Enter');await brief('point')
   for(let i=0;i<5;i++)await key('ArrowDown')
   await key('Enter');await brief('cut')
   await btn('Move').focus();await key('Enter')
   await btn(/^B /).focus();await key('Enter')
   await board.focus()
   for(let i=0;i<7;i++)await key('ArrowRight')
  }
  if(i===1){
   await grid([2,5],[6,5],true);await brief('cut')
   await at(/^B /);await at('Turn 180°');await brief('turn')
   for(let i=0;i<4;i++)await at('Move right')
   for(let i=0;i<3;i++)await at('Move down')
  }
  if(i===2){
   await grid([3,4],[3,6]);await brief('cut')
   await at('Cut');await grid([9,4],[9,6]);await brief('cut2')
   for(const letter of ['B','C']){
    await at(new RegExp('^'+letter+' '));await at('Turn 180°');await brief('turn-'+letter)
    await at(letter==='B'?'Move right':'Move left')
    await at('Move up');await at('Move up')
   }
  }
  const built=await brief('solved')
  await at('Check');await wait(520)
  const feedback=await brief('answer')
  check(n+'-result',built.text.includes('Rectangle complete')&&feedback.text.includes(formula)&&feedback.text.includes('= '+total),'rectangle complete and '+formula+' = '+total,feedback.text.slice(150,510),[n+'-solved.png',n+'-answer.json'])
  const explain='All the pieces fit once. '+formula+' gives '+total+' square units. 面積守恆。'
  await at(note);await note.fill(explain);await at(txt(/My steps/));await wait(450)
  await shot(n+'-steps',true)
  await at('Files');await dl('Download project JSON',n+'-work.json')
  if(await btn('Close').isVisible())await at('Close')
  const online=await reopen(n+'-online')
  const offline=await reopen(n+'-offline',true)
  check(n+'-reopen',online.text.includes('Rectangle complete')&&offline.sw&&offline.text.includes('Rectangle complete')&&await note.inputValue()===explain,'completed model and text online and offline',offline.text.slice(160,425),[n+'-online.json',n+'-offline.json'])
  for(const label of ['question','worked solution','my work']){
   const printName=n+'-'+label.replace(' ','-')
   await p.evaluate(()=>{window.recordPrint=[];for(const event of ['beforeprint','afterprint'])window.addEventListener(event,()=>window.recordPrint.push([event,performance.now()]),{once:true})})
   await at(/Print/);await at('Print '+label);await wait(450)
   const recorded=await p.evaluate(()=>window.recordPrint)
   await p.emulateMedia({media:'print'})
   const text=await p.locator('body').innerText()
   save(printName+'-print.json',{recorded,text})
   await p.pdf({path:dst(printName+'.pdf'),format:'A4',printBackground:true,preferCSSPageSize:true})
   await p.emulateMedia({media:'screen'})
   console.log(printName,JSON.stringify(recorded),text.slice(0,85))
   if(await btn('Close').isVisible())await at('Close')
  }
  if(i===0){await board.focus();await key('Control+z')}else await at(/^Undo/)
  await brief('undo');await at('Reset');await wait(350);await brief('reset')
  await ctx.close()
  const y=await start('g',w===1440?390:1440)
  await y.at('Files');await y.choose('Open project JSON',dst(n+'-work.json'));await y.wait(400)
  const imported=await y.shot(n+'-transfer')
  await y.at(/^Undo/)
  const after=await y.shot(n+'-transfer-undo')
  check(n+'-transfer',imported.text.includes('Rectangle complete')&&await y.role('textbox',/How do you know/).inputValue()===explain&&!after.text.includes('Rectangle complete'),'complete build, notes, reversible history',after.text.slice(130,450),[n+'-transfer.json',n+'-transfer-undo.json'])
  await y.ctx.close()
 })
})
