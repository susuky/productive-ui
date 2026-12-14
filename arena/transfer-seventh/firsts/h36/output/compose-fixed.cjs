const {run}=require('./host.cjs');
run(async make=>{
 const {p,tap,context,choose,record,shot,drag}=await make(320,'input/product');
 await tap(p.getByText('File',{exact:true}));await tap(p.getByText('Open',{exact:true}));
 await choose(()=>tap(p.getByText('Open File',{exact:true})), 'input/fixtures/harbor-draft.json');
 const {rect}=await record();console.log(await record());
 await drag(rect.x+25,rect.y+134,rect.x+215,rect.y+134);console.log(await record());await shot('touch');
 await tap(p.getByText('File',{exact:true}));await tap(p.getByText('Export',{exact:true}));await p.waitForTimeout(300);await shot('export');
 console.log(await p.locator('#popups button').evaluateAll(els=>els.map(e=>[e.className,e.textContent,e.getBoundingClientRect().toJSON()])));
 await p.getByText('Ok',{exact:true}).tap();await p.waitForTimeout(100);
 await p.evaluate(()=>{
 const proof=document.createElement('dialog');proof.style='width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;border:none;background:#212729;color:#fff;font:14px system-ui;margin:0;text-align:center;';document.body.append(proof);proof.showModal();
 proof.innerHTML='<div style="padding:16px;background:#394043">← Edit    240 × 160    Pin again</div><div style="padding:30px 16px 0">Before          After</div><div id="proofFrames" style="display:flex;gap:8px;align-items:center;height:236px;justify-content:center;position:relative"></div><div style="padding:15px">Before    <b style="background:#9de9be;color:#20332d;padding:8px 14px">Split</b>    After</div><div style="padding:24px 8px;border-top:1px solid #566;margin-top:20px">Save project   <b style="background:#9de9be;color:#20332d;padding:12px 15px">Export split PNG</b></div>';
 let image=new Image; image.src=AppConfig.layers[0].link.src;image.style.width='140px';proofFrames.append(image);
 let now=FileSave.build_save_canvas('PNG','All').canvas;now.style.width='140px';proofFrames.append(now);
 });await shot('composition-A');
 await p.evaluate(()=>{proofFrames.firstChild.style='position:absolute;width:288px;clip-path:inset(0 50% 0 0)';proofFrames.lastChild.style='width:288px';proofFrames.insertAdjacentHTML('beforeend','<div style="position:absolute;width:2px;height:192px;background:white;display:grid;place-items:center;"><span style="background:#29352c;border-radius:24px;border:2px solid white;padding:6px 8px;position:absolute;">↔</span></div>')});
 await shot('composition-B');await context.close()
}).catch(console.error)
