require('./runtime.cjs')(async({start,fs})=>{
 const p=await start(320,480), regions=JSON.parse(fs.readFileSync('site/session.json')).regions,peaks=JSON.parse(fs.readFileSync('site/waveform.json')).peaks;
 await p.evaluate(({regions,peaks})=>{
 document.querySelector('link').remove();document.body.innerHTML='<style>body{font:15px Arial;color:#152136;margin:0;background:#f4f6f7}section{padding:13px 18px;background:#132136;color:white}h3{margin:0 0 14px;font-size:16px}header,article{padding:10px 14px;background:white;border-bottom:1px solid #dedede;line-height:1.45}article.on{background:#fff5de;border-left:4px solid orange}canvas{display:block;margin:6px 0 12px}b{font:13px monospace;}em{color:#ffc566;font-style:normal}</style><header><strong>Field Notes</strong></header><section><h3>Morning market</h3><canvas width="284" height="132"></canvas><b>▶ 09.200 / 20.000 <em>▶ Preview R03</em></b></section>'+regions.map(r=>'<article class="'+(r.id==='R03'?'on':'')+'"><strong>'+r.id+' '+r.label+'</strong> <b>'+r.startMs+'–'+r.endMs+' ms</b><br>'+r.note+'</article>').join('');
 const c=document.querySelector('canvas').getContext('2d');
 function wave(lo,hi,top,h,handles){
  const x=t=>284*(t-lo)/(hi-lo);
  c.fillStyle='#adbfce';c.font='12px monospace';c.textAlign='center';
  for(let i=0;i<284;i+=3){let t=lo+(hi-lo)*i/284,y=(peaks[Math.floor(t/20)]||0)*h*.67;c.fillStyle=t>=9200&&t<10500?'#ffca67':'#6ae2d0';c.fillRect(i,top+h/2-y,2,y*2)}
  for(let r of regions){
   const a=x(r.startMs),b=x(r.endMs),s=r.id==='R03';
   c.fillStyle=s?'#ffca6722':'#6ae2d013';c.fillRect(a,top,b-a,h);
   c.fillStyle=s?'#ffca67':'#6ae2d0';c.fillText(r.id,(a+b)/2,top+12);
   if(s&&handles){ c.fillRect(a,top,2,h);c.fillRect(b-2,top,2,h);c.fillRect(a-17,top,19,28);c.fillRect(b-2,top+h-28,19,28);c.fillStyle='#152136';c.fillText('‹',a-8,top+18);c.fillText('›',b+8,top+h-9) }
  }
 }
 wave(0,20000,0,132,true);
 window.flip=()=>{c.clearRect(0,0,284,132);wave(0,20000,0,38,false);wave(8050,11650,44,88,true)}
 },{regions,peaks});
 for(const id of ['A','B']){await p.screenshot({path:'output/layout'+id+'.png'});await p.evaluate(()=>window.flip())}
})
