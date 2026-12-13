const fs=require('node:fs')
const read=name=>fs.readFileSync(name,'utf8')
fs.writeFileSync('site/index.html',read('output/page.html').replace('%CSS%',()=>read('output/style.css')).replace('%EXAMPLE%',()=>read('input/cover.json').trim()).replace('%CODE%',()=>read('output/app.js')))
