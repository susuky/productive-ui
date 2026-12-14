require('./lab.cjs')(async open=>{
 const {page,shot,ctx}=await open(320,true)
 const [file]=await Promise.all([page.waitForEvent('filechooser'),page.keyboard.press('o')])
 await file.setFiles('input/fixtures/harbor-draft.json')
 await page.waitForFunction(()=>AppConfig.layers.length===2 && State.action_history_index===1)
 let art=await page.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL())
 let ref='data:image/png;base64,'+require('fs').readFileSync('input/fixtures/harbor.png').toString('base64')
 for(let k=0;k<2;k++){
 await page.setContent(`<meta name="viewport" content="width=device-width, initial-scale=1"><style>
 body{background:#242a2c;margin:0;color:white;font:14px Arial;display:flex;flex-direction:column;height:100vh}header,footer,nav,section{display:flex;justify-content:space-between;align-items:center}header,footer{background:#323a3c;padding:8px}button{background:#454d4f;border:none;color:white;font:bold 13px Arial;padding:12px 9px;border-radius:5px}.ok{background:#adecab;color:#183922}main{margin:auto}section{position:relative;background:url(${art}) center/100%;width:288px;height:192px;image-rendering:pixelated}section:before{content:'';width:40%;height:100%;background:url(${ref}) left center/288px 192px;border-right:2px solid white}b{position:absolute;top:${k?100:50}%;left:40%;transform:translate(-50%,-50%);border-radius:24px;background:#1e2829;padding:6px 8px;border:2px solid #fff}nav{margin:10px 0}small{text-align:center;margin-top:8px;display:block;font:13px Arial}footer button{width:30%}aside{display:flex;align-items:center;justify-content:space-between;padding:0 8px 10px}button img{width:34px;margin-right:5px;vertical-align:middle}
 </style><header><button>‹ Editor</button><button>Save proof</button><button class=ok>Split PNG</button></header>
 <main><nav>${k?'<strong>Before</strong> 40% <strong>After</strong>':'<strong>harbor.png</strong> 240 × 160 px'}</nav>
 <section><b>‹ ›</b></section>${k?'':'<small>Before 40% · After 60%</small>'}</main>
 <aside><button>Replace before</button><span>${k?'240 × 160 px':'40%'}</span></aside><footer><button>Before</button><button class=ok>Split</button><button>After</button></footer>`)
 await shot('study'+k)}
 await ctx.close()})
