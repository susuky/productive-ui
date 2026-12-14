const {delay,write,path,fs,read}=require('./runner.cjs')
function controls(a,s,dir){
 const {p,c,phone,size,log}=s
 const L=q=>typeof q==='string'?p.locator(q):q
 const act=async(q,opts)=>{let l=L(q);log.push([phone?'tap':'click',l.toString()]);if(phone)await l.tap(opts);else await l.click(opts);await delay(140)}
 const type=async(q,value)=>{let l=L(q);await act(l);log.push(['input',l.toString(),String(value)]);if(phone||String(value).includes('\n')||/[^\x00-\x7f]/.test(value))await l.fill(String(value));else{await p.keyboard.press('Control+a');if(String(value))await p.keyboard.type(String(value),{delay:10});else await p.keyboard.press('Backspace')}await delay(110)}
 const selectList=async id=>act(p.locator('.row,.choose,.select-row,.pick').filter({hasText:id}).filter({visible:true}).last())
 const selectWave=async id=>act(p.locator('#waveform [aria-label^="Select '+id+'"],#track [aria-label^="Select '+id+'"],#timeline [aria-label^="Select '+id+'"]').first())
 const edit=async(id='R03')=>{if(a==='W30'||(phone&&a==='W32'))await act('#edit');else if(phone&&a==='W14')await act('#edit-selected');else if(phone&&a==='W25')await act('[aria-label="Edit '+id+'"]');await L('#start').waitFor({state:'visible'});await delay(200)}
 const save=async()=>{await act('#form button[type=submit]');await delay(260)}
 const menu=async()=>{if(a==='W32'&&phone&&!(await L('#save').isVisible()))await act('#menu')}
 const download=async (name,csv=false)=>{await menu();const [d]=await Promise.all([p.waitForEvent('download'),act(csv?'#csv':'#save')]);let file=path.join(dir,name+(csv?'.csv':'.json'));await d.saveAs(file);log.push({download:name,suggested:d.suggestedFilename(),path:path.basename(file)});return file}
 const open=async(file,wait=3500)=>{await menu();const [f]=await Promise.all([p.waitForEvent('filechooser'),act('#open')]);await f.setFiles(file);log.push({fileChooser:path.basename(file),wait});await delay(wait)}
 const shot=async(name,wait=260)=>{await delay(wait);let img=path.join(dir,name+'.png');await p.screenshot({path:img});log.push({name,wait,viewport:await p.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,scrollX,scrollY})),visibleText:await p.locator('body').innerText(),values:await p.locator('input:visible,textarea:visible').evaluateAll(els=>Object.fromEntries(els.map(e=>[e.id,e.value])))})}
 return {...s,L,act,type,selectList,selectWave,edit,save,menu,download,open,shot}
}
module.exports={controls}