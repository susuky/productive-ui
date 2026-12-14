const name=process.argv[2]||'touch';
require('./runner.cjs')(name,async({open,log,capture,upload,data,assert,fs,base})=>{
 const fr=JSON.parse(fs.readFileSync('input/inputs/catalogs/fr.json'));
 const eq=assert.deepEqual;
 for(const width of [390,320]){
   const p=await open(width,width===390?640:480);
   const tap=selector=>p.tap(selector);
   const mobileFile=async selector=>{
      await tap('#files');
      const d=p.waitForEvent('download');
      await tap(selector);
      const received=await d;
      log('Touch download',received.suggestedFilename());
      return JSON.parse(fs.readFileSync(await received.path(),'utf8'));
   };
   const replace=async value=>{await tap('#target');await p.fill('#target',value)};
   const key=()=>p.innerText('#phoneKey'),target=()=>p.inputValue('#target');
   async function layout(){
      const result=await p.evaluate(()=>{
       const controls=[...document.querySelectorAll('button,input,textarea,select')].filter(n=>n.offsetWidth);
       const clipped=controls.filter(n=>{
        if(n.closest('#rows')||n.closest('#fields'))return false;
        const rect=n.getBoundingClientRect();
        return rect.right>innerWidth+1||rect.x<0||rect.y<0||rect.bottom>innerHeight+1||n.scrollWidth>n.clientWidth+2;
       });
       return {width:innerWidth,docWidth:document.documentElement.scrollWidth,clipped:clipped.map(n=>n.id)};
      });
      eq(result,{width,docWidth:width,clipped:[]});
   }
   await layout();
   const original=await data(p);await tap('#review');await layout();eq(await key(),'guide.hello');
   await replace('歡迎，');await tap('#approve');eq(await data(p),original);
   await tap('.token');eq(await target(),'歡迎，{guest}');
   await tap('#next');eq(await key(),'guide.intro');await tap('#back');
   await tap('#rows li:first-child button');eq(await target(),'歡迎，{guest}');
   await tap('#cancel');eq(await target(),original.entries[1].target);
   await tap('#approve');eq(await key(),'guide.intro');eq((await data(p)).entries[1].status,'approved');
   await replace('新港的三件展品');await tap('#draft');eq(await key(),'tour.progress');
   eq((await data(p)).entries[2].status,'draft');
   await tap('#undo');eq((await data(p)).entries[2].status,'empty');
   await tap('#redo');eq((await data(p)).entries[2].status,'draft');
   await tap('#clear');eq((await data(p)).entries[2].status,'empty');
   await tap('#undo');eq(await target(),'新港的三件展品');
   await tap('#back');await layout();
   log(width,'Review, required slots, one-tap insert, navigation buffer, Cancel, Approve, draft, Undo/Redo, Clear and back pass');
   const zh=await mobileFile('#copy');eq(zh,await data(p));
   await p.reload();await p.waitForSelector('#rows li');eq(await data(p),zh);
   await tap('#files');const chooser=p.waitForEvent('filechooser');await tap('#open');
   await (await chooser).setFiles('site/catalogs/fr.json');
   await p.waitForFunction(()=>document.getElementById('locale').textContent.includes('French'));
   eq(await data(p),fr);await layout();
   await tap('#review');eq(await key(),'tour.progress');
   await replace('Sur {total}, étape {index}');await tap('#approve');eq(await key(),'tour.next');await layout();
   await replace('Suivant');await tap('#approve');eq(await key(),'object.less');
   await tap('#approve');eq(await key(),'lantern.title');
   await replace('La lanterne rouge');await tap('#approve');eq(await key(),'card.caption');
   eq(await p.isDisabled('#previous'),true);eq(await p.isDisabled('#next'),true);
   await tap('#approve');eq(await p.innerText('#blankTitle'),'All 20 entries approved');
   eq(await p.isHidden('#review'),true);await layout();
   if(width===320)await capture(p,name+'-complete');
   await tap('#undo');eq(await p.locator('#rows li').count(),1);
   await tap('#redo');eq(await p.locator('#rows li').count(),0);
   await tap('#reset');eq(await p.locator('#rows li').count(),20);
   const approved=await data(p);assert(approved.entries.every(e=>e.status==='approved'));
   const lang=await mobileFile('#publish');eq(lang.strings,Object.fromEntries(approved.entries.map(e=>[e.key,e.target])));
   await p.goto(base+'guide/');await p.getByText('Welcome, Ari!').waitFor();
   await upload(p,lang);await p.getByText('Maison du phare').waitFor();
   eq(await p.innerText('#progress'),'Sur 3, étape 1');eq(await p.innerText('#object'),'La lanterne rouge');
   await tap('#next');await tap('#more');eq(await p.innerText('#story'),lang.strings['card.story']);
   if(width===390)await capture(p,name+'-guide');
   await tap('#back');eq(await p.innerText('#progress'),'Sur 3, étape 1');
   log(width,'Save copy, reload, open French, finish all five unfinished rows, last undo/redo, show all, load actual visitor pack on phone: pass');
 }
});
