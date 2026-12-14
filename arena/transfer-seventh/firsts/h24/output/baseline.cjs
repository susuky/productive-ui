require('./host.cjs')(async open=>{
 for (const width of [1440,390,320]) {
  const p=await open(width);
  await p.screenshot({path:'output/base-'+width+'.png'});
  console.log(await p.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT,AppConfig.ZOOM,AppConfig.TOOL.name,document.querySelector('#main_menu').innerText,document.querySelector('#canvas_minipaint').getBoundingClientRect().toJSON()]));
  try {
   await (width==1440?p.getByText('File',{exact:true}).first().click():p.getByText('File',{exact:true}).first().tap());
   await p.screenshot({path:'output/menu-'+width+'.png'});
   await (width===1440?p.getByText('Open',{exact:true}).first().click():p.getByText('Open',{exact:true}).first().tap());
   const file=p.waitForEvent('filechooser'); await (width===1440?p.getByText('Open File',{exact:true}).first().click():p.getByText('Open File',{exact:true}).first().tap());
   await (await file).setFiles('input/fixtures/harbor.png'); await p.waitForTimeout(400);
   await p.screenshot({path:'output/loaded-'+width+'.png'});
   console.log(await p.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT,AppConfig.ZOOM,AppConfig.TOOL.name,document.querySelector('#canvas_minipaint').getBoundingClientRect().toJSON()]));
  } catch(e) {console.log(e.message)}
  await p.context().close();
 }
},'input/product');
