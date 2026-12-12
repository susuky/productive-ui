const {run,snap,save,hit,pause,cp}=require('./probe.cjs');
run('browse',async ({p,d,steps,width,alias})=>{
 const area=await p.locator('#board').count();
 const inspect=async name=>{let r=await snap(p,d,name);if(width==1440&&alias=='original')console.log(name, r.text.slice(0,2000),JSON.stringify(r.controls.map(x=>x.slice(0,5))))};
 if(area){
 if(alias!=='original'){await hit(p,p.locator('a[href="#lessons"]'));await inspect('lessons');let details=p.locator('#lessons summary');for(let elt of await details.all())await hit(p,elt);if(await details.count())await inspect('details');await hit(p,p.locator('a').filter({hasText:/Try/}).first());await pause(300)}
 await hit(p,p.locator('#hint'));await inspect('hint');
 save(d+'/board.html',await p.locator('#board').evaluate(e=>e.outerHTML));await hit(p,p.locator('#print'));await inspect('print');await p.keyboard.press('Escape');
 }else{
 await hit(p,p.getByText(/Try Sundown/).first());await pause(450);await inspect('start');await p.locator('textarea').first().isVisible().then(async v=>{if(!v&&await p.getByText(/Listen|second|chime/i).count())await hit(p,p.getByText(/Listen|second|chime/i).first())});await inspect('editor')
 }
 await hit(p,p.locator('#files'));await inspect('files');
});

