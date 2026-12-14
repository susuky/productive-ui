require('./check.cjs')(async({width,height,page,act,button,box,shot,committed})=>{
 await page.evaluate(()=>['pointerdown','touchstart','touchend','pointerup','mousedown','click'].forEach(t=>document.addEventListener(t,e=>console.log(e.type,e.target.outerHTML.slice(0,90),e.timeStamp),true)));
 page.on('console',msg=>console.log(width,msg.text()));
 await box(42,height/2,178,height/2+84);
 console.log(width,'export button',await button('export-button').boundingBox());
 await page.waitForTimeout(430);
 await act(button('export-button'));
 if(!await button('export-dialog').isVisible())await act(button('export-button'));
 await act(page.getByText('[preview]',{exact:true}));
 await act(page.getByRole('button',{name:/extended/}));
 await act(page.getByRole('button',{name:/basic/}));
 await act(page.getByRole('button',{name:/none/}));
 await shot('wrap');
 await act(page.getByRole('button',{name:/# hash/}));
 const basic=await button('export-text').textContent();
 console.log(width,basic);
 await act(button('copy-to-clipboard'));
},'native-probe',[[320,480],[390,640]]);
