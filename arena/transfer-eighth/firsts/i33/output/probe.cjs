const {run}=require('./host.cjs');run(async({page,url})=>{
 for(const w of [1440,320]){
 const p=await page(w);await p.goto(url+'/site/');await p.waitForSelector('#saved:not(:empty)');
 const probe=()=>p.evaluate(()=>{
 const app=window.app, el=app.ui.editor;
 el.dispatchEvent(new Event("input"));el.value='select 54321, 17423';
 const range=document.createRange();range.setStart(el.firstChild,0);range.setEnd(el.firstChild,12);
 getSelection().removeAllRanges();getSelection().addRange(range);
 const pre=[getSelection().toString(),el.query,document.activeElement.id];
 app.ui.buttons.execute.click();
 return [pre,el.query,app.ui.result.innerText,localStorage.getItem('sqlime.query.new.db')];
 });
 console.log('initial',w,await probe());await p.reload();await p.waitForSelector('#saved:not(:empty)');console.log('reopen',w,await probe());
 await p.context().close();
 }
})
