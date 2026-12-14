require('./host.cjs')(async open=>{
 const {page,pick,drag,shot}=await open(320,true);
 await pick('input/fixtures/harbor-draft.json');
 const before=await page.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 const r=await page.locator('#canvas_minipaint').boundingBox();
 await drag(r.x+25,r.y+52,r.x+215,r.y+24);
 const after=await page.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 await page.waitForTimeout(1800);
 await page.evaluate(({before,after})=>{
   let el=document.createElement('div');el.id='mock';
   el.innerHTML='<style>#mock{position:fixed;inset:105px 0 0;z-index:20;background:#525a5c;display:flex;flex-direction:column;align-items:center;justify-content:space-between;width:100%;color:white}#mock nav{display:flex;justify-content:space-between;align-items:center;background:#293032;width:100%;padding:8px}#mock button{height:40px;font-size:14px;padding:0 10px}#mock .selected{background:#adecab;color:#1a4028}#mock main{position:relative;width:240px;aspect-ratio:1.5;background-size:cover;image-rendering:pixelated}#mock i{position:absolute;top:0;bottom:0;left:68%;width:2px;background:white}#mock b{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:22px;padding:0 6px;background:#252d31;border:2px solid white;border-radius:50px;}#mock footer{width:100%;display:flex;justify-content:space-evenly;padding:10px;background:#292f31}</style><nav><button>← Edit</button><strong>Compare</strong><button>Replace before</button></nav><main><i><b>↔</b></i></main><div><button>Before</button> <button class=selected>Split 68%</button> <button>After</button></div><footer><button>Save project</button><button class=selected>Export split PNG</button></footer>';document.body.append(el);
   el.querySelector('main').style.backgroundImage='url('+before+'),url('+after+')';el.querySelector('main').style.backgroundSize='100% 100%';
   let img=document.createElement('img');img.style='width:100%;clip-path:inset(0 0 0 68%);position:absolute;inset:0';img.src=after;el.querySelector('main').prepend(img);
 },{before,after});
 await shot('layout-inplace');
 await page.evaluate(()=>{document.querySelector('#mock').style='inset:0;z-index:350;background:#22292b';document.querySelector('#mock main').style.width='288px';document.querySelector('#mock b').style='top:100%;background:#ffffff;color:#182629;border:1px solid #1f2d32;'});
 await shot('layout-review');
})
