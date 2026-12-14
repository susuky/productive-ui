const run=require('./host.cjs');
run(async(pageAt)=>{
 const p=await pageAt(320,'input/product/');
 await p.locator('#main_menu_0_0').tap();
 await p.getByText('Open',{exact:true}).first().tap();
 const [f]=await Promise.all([p.waitForEvent('filechooser'),p.getByText('Open File ...',{exact:false}).first().tap()]);
 await f.setFiles('input/fixtures/harbor-draft.json');
 await p.waitForFunction(()=>AppConfig.layer.id===3);
 await p.waitForTimeout(250);
 const before=await p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 await p.locator(".ajs-success").waitFor({state:"hidden",timeout:10000});await p.locator('#mobile_menu_button').tap(); await p.locator('#layers .visibility').first().tap();await p.waitForTimeout(200);
 const after=await p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 for(const centered of [false,true]){
  await p.setContent(`<meta name="viewport" content="width=device-width, initial-scale=1"><style>
 body{background:#202728;color:white;margin:0;font:14px Arial;display:flex;flex-direction:column;height:100%}
 header,footer,nav{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px;background:#323a3c}
 main{flex:auto;display:grid;place-content:center}article{position:relative;width:${centered?282:240}px;aspect-ratio:1.5}
 img{position:absolute;inset:0;width:100%;image-rendering:pixelated}img+img{clip-path:inset(0 0 0 33%)}i{position:absolute;left:33%;border-left:2px solid white;height:100%;box-shadow:0 0 2px #0009}i:after{content:"↔";background:#293131;border:1px solid white;position:absolute;bottom:${centered?'-16px':'42%'};font:24px/32px Arial;text-align:center;border-radius:50%;width:32px;left:-18px}
 button{background:#414a4c;color:white;border:0;font:14px Arial;border-radius:5px;padding:10px}b{color:#adecab}
 footer button:last-child{background:#adecab;color:#173428}nav button{flex:1}aside{display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px}
 </style><header><button>‹ Edit</button>240 × 160<button>Save project</button></header>
 ${centered?'':'<nav><button>Before</button><button><b>Split</b></button><button>After</button></nav>'}
 <main><aside>Before <b>33%</b> After</aside><article><img src="${before}"><img src="${after}"><i></i></article></main>
 ${centered?'<nav><button>Before</button><button><b>Split</b></button><button>After</button></nav>':''}
 <footer><button>Replace before</button><button>Export split PNG</button></footer>`);
  await p.screenshot({path:'output/layout-'+(centered?'bottom':'top')+'.png'})
 }
})
