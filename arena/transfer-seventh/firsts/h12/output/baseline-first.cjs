require('./host.cjs')(async start=>{for(const width of [320,390,1440]){
const {p,hit,shot,file,phone}=await start(width);
await shot('original');
if(phone){await hit(p.locator('#left_mobile_menu_button'));await shot('original-menu')}
else {
console.log(await p.locator('#main_menu').innerText());
await file(()=>p.keyboard.press('Control+o'),'input/fixtures/harbor-draft.json');
await shot('original-open');
const r=await p.locator('#canvas_minipaint').boundingBox();
console.log(r,await p.evaluate(()=>[AppConfig.TOOL.name,AppConfig.ZOOM,AppConfig.layers.length]));
await p.mouse.move(r.x+12,r.y+20);await p.mouse.down();await p.mouse.move(r.x+r.width-12,r.y+60,{steps:16});await p.mouse.up();
await p.keyboard.press('Control+Shift+s');await p.waitForTimeout(250);await shot('original-dialog');
console.log(await p.locator('#popups').innerText());}
}},'input/product')
