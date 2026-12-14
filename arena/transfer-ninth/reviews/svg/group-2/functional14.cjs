globalThis.lineDiff=(a,b)=>{
 let r=a.split('\n'),s=b.split('\n')
 return Array.from({length:Math.max(r.length,s.length)},(_,i)=>{
 let left=r[i]??'',right=s[i]??'',cells=[]
 for(let j=0;j<Math.max(left.length,right.length);j++)if((left[j]??' ')!==(right[j]??' '))cells.push({column:j+1,expected:left[j],observed:right[j]})
 return {line:i+1,expected:left,observed:right,expectedWidth:left.length,width:right.length,mismatch:cells}
 })
}
globalThis.compare=(label,expected,got)=>{
 let rows=lineDiff(expected,got),result=rows.every(r=>!r.mismatch.length)&&expected.split('\n').length===got.split('\n').length
 record.outputs[label]={match:result,exact:expected===got,rows}
 snap();return result
}
globalThis.check=async(id,ok,explain='')=>{
 if(!record.tests[id])record.tests[id]={status:ok?'passed':'failed',at:now(),observation:explain}
 else note('later attempt',id,ok,explain)
 if(!ok){await shot(id+'-first-failed');note('failure',id,await visible())}
 say('result',id,ok,explain);snap()
}
globalThis.textPanel=()=>p.getByTestId('export-text')
globalThis.txt=async (name,open=false)=>{
 if(open)await exp()
 if(!await textPanel().isVisible()){
  let b=p.getByRole('button',{name:/^(?:text )?\[?preview\]?$/i}).first()
  if(!await b.isVisible()&&await p.getByRole('group',{name:'Export format'}).count())await use(p.getByRole('group',{name:'Export format'}).getByRole('button',{name:/text/i}))
  if(!await textPanel().isVisible())await use(b)
 }
 await textPanel().waitFor({state:'visible'});note('configuration',name,await visible())
 return storeText(name,await textPanel().innerText())
}
globalThis.undoRedo=async(undo=true)=>{
 if(m)await button(undo?/^\[?undo/i:/^\[?redo/i)
 else await key(undo?'Control+z':'Control+Shift+z')
 await wait(240)
}
globalThis.copy=async name=>{
 await button(/copy.*clipboard/i)
 await wait(150)
 return storeText(name,await p.evaluate(()=>navigator.clipboard.readText()))
}
globalThis.preSvg=async(label)=>{
 let b=p.getByRole('button',{name:/^(\[?download.*svg)/i}).first()
 if(!await b.isVisible())await button(/^(?:svg|svg preview)$/i)
 await b.waitFor({state:'visible'})
 await wait(380)
 note('svg preview',label,await visible())
}
globalThis.f123=async (initial=false)=>{
 let drawing=await txt('drawing',!initial)
 await check('S01',compare('drawing',baseline('extended'),drawing),'Desk '+drawing.split('\n').length+' 行，逐格比對本尺寸原版')
 await exp();await undoRedo()
 let undo=await txt('undo',true)
 await exp();await undoRedo(false)
 let redo=await txt('extended',true)
 await shot('extended-text')
 let one=compare('undo',baseline('undo'),undo),two=compare('redo',drawing,redo)
 await check('S02',one&&two,'復原後 '+undo.split('\n').length+' 行，重做與本次原圖逐行相符 '+two)
 let clip=await copy('extended-clipboard')
 await check('S03',compare('extended-copy',redo,clip)&&clip===redo&&clip.includes('A&B <C>')&&clip.includes('►'),'已從瀏覽器剪貼簿讀回 '+clip.length+' 字元')
 await preSvg('extended')
}
globalThis.fnExpr=async cb=>{try{await cb()}catch(e){say('interruption',e.message);note('interruption',e.stack,await describe());snap();throw Error(e.stack+' '+dir+' '+JSON.stringify(await describe()))}}
await fnExpr(async()=>{await f123(true);info(await describe(),await p.locator('svg:visible').evaluateAll(ns=>ns.map(n=>[n.getBoundingClientRect(),[...n.querySelectorAll('text')].map(t=>t.textContent)])));await shot('extended-svg');globalThis.first=await native(()=>button(/download.*svg/i),'extended');info(first)})
