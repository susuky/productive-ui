export default async function(s){
 const p=s.receiverPage;
 await p.bringToFront();
 await p.setViewportSize({width:1440,height:900});
 await p.getByRole('button',{name:'kanso 筆記總覽',exact:true}).click();
 const search=p.getByLabel('搜尋全部知識',{exact:true});
 await search.fill('');
 await p.mouse.click(1100,85);
 await s.delay(500);
 const desktop=await s.shot('overview-final-1440',p);
 await p.setViewportSize({width:390,height:844});
 await s.delay(500);
 const phone=await s.shot('overview-final-390',p);
 const receipt={at:new Date().toISOString(),productSealedAt:'2026-12-10T00:42:10.373Z',workspace:'receiver final continued workspace',frames:[{name:'overview-final-1440.png',viewport:desktop.viewport,overflow:desktop.overflow},{name:'overview-final-390.png',viewport:phone.viewport,overflow:phone.overflow}]};
 await s.record('post-seal-overview-frames.json',receipt);
 return receipt;
}
