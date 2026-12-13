require('./run.cjs')(async(b,url)=>{
 const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true});p.setDefaultTimeout(3000);
 await p.goto(url+'input/');await p.waitForSelector('#list button');
 const shot=async(name)=>p.screenshot({path:'output/'+name+'.jpg',quality:74});
 await p.locator('[data-id="studio-21"]').tap();
 console.log('Original mobile',await p.locator('#text').boundingBox(),await p.locator('#date').inputValue());await shot('original');
 await p.locator('[name=x]').fill('110.1');await p.locator('#text').fill('Open house');await p.locator('#undo').tap();
 console.log('undo text',await p.locator('#text').inputValue(),await p.locator('[name=x]').inputValue());
 await p.locator('#undo').tap();await p.locator('#pages button').last().tap();await p.locator('#pages button').first().tap();
 await p.addStyleTag({content:'header{height:50px;padding:4px;overflow:hidden}.brand,.foot{display:none}.workspace{height:285px;grid-template-rows:42px 1fr}.inventory{order:-1}#list{display:flex;overflow:auto} #list button{min-width:144px}.inventory .section-title,.properties .section-title{display:none}.properties{padding:10px}.inventory{padding:4px}form{gap:5px}label input,legend{margin:0}'});
 await shot('strip');
 await p.addStyleTag({content:'main{display:grid;grid-template-columns:186px 134px}.workspace{grid-area:1/1}.inventory{grid-area:1/2;height:285px;overflow:auto}#list{display:grid;grid-template-columns:1fr}#list button{min-width:0}.properties{grid-area:2/1/auto/-1}.page-bar>span{display:none}#pages{max-width:100%}.board{margin:0 6px}'});
 await shot('rail');
})
