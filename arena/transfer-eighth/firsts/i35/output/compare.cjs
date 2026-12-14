require('./host.cjs')(async open=>{
  const p=await open(320)
  const views=[]
  for(const live of [false,true]) {
   await p.evaluate(live=>{
    const borrower=sample.members[6]
    document.body.innerHTML='<style>body{background:white;padding:12px}button{margin:0;width:100%;text-align:left;display:flex;align-items:center;gap:8px;padding:6px 8px} button b{font:600 15px monospace;background:#ffdf90;padding:4px} .picked{background:#ddf4ec}section{display:flex;gap:8px;flex-direction:column} footer{position:absolute;bottom:0;width:100%;left:0;padding:12px;background:#f6f8f5}footer button{justify-content:center}p{margin-bottom:8px}label{display:flex;gap:6px}input{max-width:100%}</style><p><strong>'+borrower.name+' · '+borrower.id+'</strong></p><p><input type=search placeholder="Tool name or asset ID"></p><section></section><footer></footer>'
    const selected=new Set(['T-003','T-005','T-009'])
    for(const {id,name} of sample.assets.filter(a=>['T-002','T-003','T-004','T-005','T-009'].includes(a.id))){
     const bt=document.createElement('button');bt.innerHTML='<b>'+id+'</b>'+name
     document.querySelector('section').append(bt)
     if(selected.has(id))bt.className='picked'
     bt.onclick=()=>{bt.classList.toggle('picked');if(selected.has(id))selected.delete(id);else selected.add(id);refresh()}
    }
    function refresh(){document.querySelector('footer').innerHTML=(live?'<p>'+Array.from(selected).join(' · ')+'</p>':'')+'<button class=primary>Review '+selected.size+' tools</button>'}
    refresh()
   },live)
   views.push(await p.screenshot());await p.getByText('Detail sander').tap();views.push(await p.screenshot())
  }
  await p.setViewportSize({width:1280,height:480})
  await p.setContent('<body style="margin:0;display:flex">'+views.map(v=>'<img src="data:image/png;base64,'+v.toString('base64')+'">').join('')+'</body>')
  await p.screenshot({path:'output/trays.png'})
})
