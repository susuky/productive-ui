const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 try{
 for (let width of [1280,320]) for(let mode of ['above','beside']){
 let page=await b.newPage({viewport:{width,height:width===320?568:768}})
 await page.goto(pathToFileURL(process.cwd()+'/checks/original/index.html').href)
 await page.addStyleTag({content:`
 main,header{max-width:1350px;padding:10px}header p,.toolbar{display:none}
 #shelves{gap:14px}#draft{display:flex;align-items:center;flex-wrap:wrap;gap:7px;background:#eee8de;padding:8px}
 #draft b{font-size:16px}#draft input{width:62px;padding:7px}#draft select{font:inherit;padding:7px}
 #wrapper{display:grid;gap:8px;align-items:start}
 @media(min-width:800px){.beside{grid-template-columns:1fr 260px}.beside #draft{grid-column:2;grid-row:1}}
 @media(max-width:799px){h1{font-size:20px}.beside #draft{order:2}}
 `})
 await page.evaluate(mode=>{
 let wrap=document.createElement('div');wrap.id='wrapper';wrap.className=mode
 document.querySelector('#shelves').before(wrap)
 wrap.innerHTML='<form id="draft"><b>P01 Morrow bowl</b><select><option>Lower shelf</option><option>Upper shelf</option></select><label>X <input id="x" value="20"></label><label>Y <input id="y" value="20"></label><button>Move</button></form>'
 wrap.append(document.querySelector('#shelves'))
 document.querySelector('form').onsubmit=e=>{e.preventDefault();let rect=document.querySelector('rect');for(let dim of ['x','y'])rect.setAttribute(dim,document.getElementById(dim).value)}
 },mode)
 await page.fill('#x','70')
 await page.click('#draft button')
 console.log(mode,width,await page.locator('rect').first().boundingBox(),await page.locator('rect').first().getAttribute('x'))
 await page.screenshot({path:'checks/'+mode+width+'.jpg',quality:72})
 await page.close()
 }
 }finally{await b.close()}
})()
