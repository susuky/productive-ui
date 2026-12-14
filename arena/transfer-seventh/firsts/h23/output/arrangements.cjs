require('./env.cjs')(async({open,fs})=>{
 const data=JSON.parse(fs.readFileSync('input/session.json')),peaks=JSON.parse(fs.readFileSync('input/product/waveform.json')).peaks;
 const page=await open(320,480);
 for(let mode of ['wide','focus']){
 await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
 <style>*{box-sizing:border-box}body{margin:0;font:15px/1.4 system-ui;background:#f7f6ef;color:#163739}header,nav,article{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px}main{padding:14px 16px 0;background:#103436;color:#fff}section{position:relative;height:${mode==='wide'?'140':'100'}px}svg{width:100%;height:100%;display:block}#region{position:absolute;top:0;bottom:0;border:2px solid #dff177;background:#e4f67b44;touch-action:none}i,big,#move{position:absolute;display:grid;place-items:center;color:#092928;background:#dff177;font-weight:700;font-style:normal;padding:2px 5px;border-radius:3px}i{left:-14px;top:-2px}big{right:-14px;bottom:-2px}#move{left:50%;top:50%;transform:translate(-50%,-50%)}article{border-top:1px solid #19333322;font-size:13px}strong{color:#dff177}nav{padding:10px 0}article.active{background:#e3efa9}</style>
 <header><b>Field Notes</b>↶　↷　☰</header><header>${data.title}</header><main>${mode==='focus'?'<div id="mini" style="height:45px"></div>':''}<nav id="time"></nav><section><div id="wave" style="height:100%"></div><div id="region"><i>‹│</i><div id="move">R03</div><big>│›</big></div></section><nav>▶ <strong id="current"></strong> Preview</nav></main>
 <header><b>Regions</b>Find ...　＋</header>${data.regions.map(r=>'<article class="'+(r.id==='R03'?'active':'')+'"><b>'+r.id+'</b><div style="flex:1"><b>'+r.label+'</b><br>'+r.note+'</div>Edit</article>').join('')}`);
 await page.evaluate(({mode,data,peaks})=>{
 const a=mode==='wide'?0:7000,b=mode==='wide'?20000:13000;
 function draw(dst,s,e){
 const arr=peaks.slice(s/20,e/20);
 dst.innerHTML='<svg viewBox="0 0 '+arr.length+' 100" preserveAspectRatio="none"><path fill="#94cebc" d="'+arr.map((v,i)=>'M'+i+','+(50-v*60)+'v'+(v*120)+'h0.74v-'+v*120+'Z').join('')+'"/></svg>'
 }
 draw(wave,a,b);if(mode==='focus')draw(mini,0,20000);
 time.innerHTML=Array.from({length:5},(_,i)=>'<span>'+(a+(b-a)*i/4)/1000+'s</span>').join('');
 function place(t){region.style.left=(t-a)*100/(b-a)+'%';region.style.width=130000/(b-a)+'%';current.textContent=t+'–'+(t+1300)+' ms'}
 place(9200);
 region.onpointerdown=e=>{const x=e.clientX;region.setPointerCapture(e.pointerId);region.onpointermove=e=>place(9200+Math.round((e.clientX-x)*(b-a)/wave.clientWidth))};
 },{mode,data,peaks});
 await page.screenshot({path:'output/'+mode+'-before.png'});const box=await page.locator('#move').boundingBox(),cdp=await page.context().newCDPSession(page);
 for(let n=0;n<=12;n++)await cdp.send('Input.dispatchTouchEvent',{type:n===0?'touchStart':n===12?'touchEnd':'touchMove',touchPoints:n===12?[]:[{x:box.x+box.width/2+28.8*n/11,y:box.y+box.height/2}]});console.log(mode,await page.innerText('#current'));
 await page.screenshot({path:'output/'+mode+'-after.png'});await cdp.detach();
 }
})
