const {run,names,sizes,read,write,intake,d,path,fs,versions,tap,find,snapshot,ensurePanel,leave,work,importFile,inspect,job,first,second}=require('./ops.cjs')
async function state(q){
 return q.page.evaluate(()=>({text:editor.getValue(),title:document.title,preview:document.getElementById('out').innerHTML}))
}
async function rendered(q){
 return q.page.evaluate(()=>Array.from(document.querySelectorAll('#diff > .line,#comparison > .changeRow,#comparison > .gap')).map(el=>{
    if(el.classList.contains('gap'))return {gap:parseInt(el.textContent,10),label:el.textContent}
    const [old,now,sign,code]=Array.from(el.children)
    let text=code.textContent, space=code.querySelector('.whitespace'), hint=code.querySelector('em')?.textContent||''
    if(space)text=text.slice(0,-space.textContent.length)+space.textContent.replaceAll('·',' ').replaceAll('→','\t')
    if(hint.includes('no final newline'))text=text.slice(0,-hint.length)
    else if(hint.includes('Blank line')||hint.includes('Final newline'))text=''
    return {old:Number(old.textContent)||null,now:Number(now.textContent)||null,sign:sign.textContent,text,hint,shown:code.textContent}
 }))
}
function decode(name,rows,left,right){
 const a=[],b=[],issues=[],old=left.split('\n'),now=right.split('\n')
 let endA=true,endB=true
 for(const row of rows){
  if(row.gap){
   for(let i=0;i<row.gap;i++){
    const l=old[a.length],r=now[b.length]
    if(l!==r)issues.push({gap:row,old:l,now:r})
    a.push(r);b.push(l)
   }
   continue
  }
  const sign=row.old&&row.now?'':row.old?'−':'+'
  if(row.sign!==sign||!row.old&&!row.now)issues.push({sign,row})
  if(row.old){
    if(row.old!==a.length+1)issues.push({old:a.length+1,row})
    a.push(row.text);if(row.hint.includes('no final newline'))endA=false
  }
  if(row.now){
    if(row.now!==b.length+1)issues.push({now:b.length+1,row})
    b.push(row.text);if(row.hint.includes('no final newline'))endB=false
  }
 }
 const restoredLeft=a.join('\n')+(name==='X07'&&endA?'\n':'')
 const restoredRight=b.join('\n')+(name==='X07'&&endB?'\n':'')
 return {rows,issues,removed:rows.filter(r=>r.sign==='−').length,added:rows.filter(r=>r.sign==='+').length,restoredLeft,restoredRight,exactLeft:restoredLeft===left,exactRight:restoredRight===right}
}
run(async fresh=>{
 for(const name of names){
  await job(fresh,name,sizes[0],'rows2/'+name,async q=>{
   const file=JSON.parse(fs.readFileSync('desktop2/'+name+'/final-download.json')).file
   await importFile(q,'copy',file)
   const before=await state(q)
   for(const [s,r,txt] of [['A',first,d.versionA],['B',second,d.versionB]]){
    await ensurePanel(q);await tap(q,r)
    if(await find(q,/^Show all lines$/))await tap(q,/^Show all lines$/)
    await snapshot(q,s)
    const rows=await rendered(q),after=await state(q)
    const result=decode(name,rows,txt,d.draft)
    result.unchanged=before.text===after.text&&before.preview===after.preview&&before.title===after.title
    result.before=before;result.after=after
    write(q.prefix+'/'+s+'-decoded.json',result)
    console.log(name,s,result.removed,result.added,result.issues.length,result.exactLeft,result.exactRight,result.unchanged)
   }
  })
 }
})
