const fs=require('fs')
const dir='output/draft'
fs.mkdirSync(dir,{recursive:true})
for(const f of ['app.js','sample.json'])fs.copyFileSync('input/product/'+f,dir+'/'+f)
const css=fs.readFileSync('input/product/style.css','utf8')+`
  header{height:46px;padding:4px 8px}.brand strong,#project,.foot .key,.page-bar>span,.inventory,.properties>.section-title,form>label,legend,.rotation button{display:none}nav{width:auto}main{height:calc(100dvh - 46px)}
  .workspace{height:auto;min-height:0;flex:1;grid-template-rows:44px minmax(0,1fr) 30px}.board{margin:0 8px}.page-bar{justify-content:space-between;padding:0 8px}
  #pages{max-width:100%}.foot{justify-content:center}.properties{padding:6px 8px}form{display:flex;gap:5px}form fieldset:not(:last-child){flex:2}form fieldset:last-child{flex:1}.rotation input{margin-top:23px;width:100%}#warning:not(:empty){margin:0;padding:8px}#active{line-height:42px;display:flex;align-items:center;justify-content:space-between}#active strong{padding-left:6px;border-left:12px solid #ffaecd}
`
fs.writeFileSync(dir+'/index.html',fs.readFileSync('input/product/index.html','utf8').replace('<form','<div id="active"><strong>#2 Studio pass</strong>2027-03-21<button>List</button></div><form'))
require('./harness.cjs')(async({app})=>{
  for(const name of ['horizontal','rail']){
    fs.writeFileSync(dir+'/style.css',css+(name==='rail'?`
    .workspace{grid-template-rows:1fr 1fr;grid-template-columns:minmax(0,1fr) 78px}.page-bar{grid-column:2;grid-row:1;align-items:start;padding-top:8px}#pages{flex-direction:column}#pages button{height:42px}
    .foot{grid-column:2;grid-row:2;text-align:center;align-items:end;padding:0 8px 12px}.board{grid-column:1;grid-row:1/-1;margin:8px}
    `:''))
    const p=await app()
    await p.click('[data-id=studio-21]')
    await p.loc('[name=x]').fill('94')
    await p.loc('[name=x]').press('Enter')
    await p.snap(name)
    console.log(name,await p.loc('#paper').boundingBox())
    await p.ctx.close()
  }
},dir)
