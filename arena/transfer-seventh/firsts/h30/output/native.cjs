const run=require('./host.cjs');
run(async(pageAt)=>{
for(let w of [1440,320,390]){
 try{
 const p = await pageAt(w,'input/product/');
 const act=async l=>w===1440 ? l.click() : l.tap();
 await act(p.locator('#main_menu_0_0'));
 await act(p.getByText('Open',{exact:true}).first());
 console.log(w,await p.evaluate(()=>document.getElementById('main_menu').innerText));
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),act(p.getByText('Open File ...', {exact:false}).first())]);
 await chooser.setFiles('input/fixtures/harbor-draft.json');
 await p.waitForFunction(()=>AppConfig.WIDTH===240);
 await p.waitForTimeout(350);
 console.log(w,await p.evaluate(()=>[AppConfig.layer.id, AppConfig.layers.length,AppConfig.ZOOM, document.querySelector('#canvas_minipaint').getBoundingClientRect().toJSON()]));
 await p.screenshot({path:'output/native-'+w+'.png'});
 await act(p.locator('#main_menu_0_0')); await act(p.getByText('Export ...',{exact:true}).first());
 await p.waitForTimeout(350);
 console.log((await p.locator('#popups').innerText()).slice(0,400));
 await p.screenshot({path:'output/native-export-'+w+'.png'});
 await p.close();
 }catch(e) {console.error(e.message)}
}
}).catch(console.error)
