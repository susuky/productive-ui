const {run}=require('./browser.cjs');
const {devices}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const shot = async (p,name) => {
  await p.waitForTimeout(400);
  await p.screenshot({path:path.join(__dirname,name+'.png')});
};
async function handset(p){
    const tap=selector=>p.locator(selector).tap();
    const key=k=>p.keyboard.press(k);
    const draft=()=>p.evaluate(()=>editor.getValue());
    console.log('UA',await p.evaluate(()=>navigator.userAgent),'CM',await p.evaluate(()=>editor.getOption('inputStyle')));
    await p.touchscreen.tap(76,80);
    await key('Control+a');
    await p.keyboard.insertText('# Morning\n\nDraft text.  \n');
    await shot(p,'mobile-typing');
    assert.equal(await draft(),'# Morning\n\nDraft text.  \n');
    await tap('#versions-button');
    await tap('#version-name');
    await p.keyboard.insertText('Morning');
    await tap('#new-version button');
    await tap('#version-close');
    await p.reload();
    assert.equal(await draft(),'# New Document');
    await tap('#versions-button');
    await tap('.version-row');
    await tap('#restore');
    await p.waitForFunction(()=>document.title==='Morning');
    await key('Control+z');
    await p.waitForFunction(()=>document.title==='New Document');
    await tap("#versions-button"); await tap(".version-row"); await tap("#restore"); await tap("#notice button");
    assert.equal(await draft(), "# New Document"); console.log("PASS touch Undo returns to draft");
    console.log('PASS Android UA touchscreen typing, reload without Browser Save, restoration + immediate keyboard Undo');
    await tap('#browsersavebutton');
    await shot(p,'mobile-browser-save');
    await tap('.sweet-alert button.confirm');
    await p.locator('.sweet-alert').waitFor({state:'hidden'});
    await p.touchscreen.tap(76,80);
    await key('Control+a');
    await p.keyboard.insertText('# Evening');
    await p.waitForFunction(()=>document.title==='Evening');
    await tap('#browsersavebutton');
    await shot(p,'mobile-overwrite');
    await tap('.sweet-alert button.cancel');
    await p.locator('.sweet-alert').waitFor({state:'hidden'});
    assert.equal(await p.evaluate(()=>localStorage.content),'# New Document');
    await tap('#browsersavebutton');
    await tap('.sweet-alert button.confirm');
    await p.locator('.sweet-alert h2').getByText('Saved',{exact:true}).or(p.locator('.sweet-alert h2',{hasText:'Saved'})).first().waitFor();
    await tap('.sweet-alert button.confirm');
    await p.locator('.sweet-alert').waitFor({state:'hidden'});
    await p.reload();
    assert.equal(await draft(),'# Evening');
    console.log('PASS Short-phone Browser Save, overwrite Cancel then Confirm and reload');
    await tap('#more');
    await tap('#spellbutton');
    await tap('#more');
    await tap('#nightbutton');
    await tap('#more');
    await tap('#sharebutton');
    assert(p.url().includes('#'));
    console.log('PASS Short-phone More menu, spell check, night mode and sharing');
}
async function geometry(p) {
    const setSize=(width,height)=>p.setViewportSize({width,height});
    const check=async(selector,w,h)=>{
        const bad=await p.locator(selector).evaluateAll(els=>els.filter(el=>{
            const rect=el.getBoundingClientRect();
            return rect.height && (rect.left<-.5 || rect.top<-.5 || rect.right>innerWidth+.5 || rect.bottom>innerHeight+.5 || (el.tagName==='BUTTON'&&el.clientWidth+1<el.scrollWidth));
        }).map(el=>[el.id,el.innerText,el.getBoundingClientRect(),el.scrollWidth,el.clientWidth]));
        assert.deepEqual(bad,[],w+'×'+h+' overflow '+JSON.stringify(bad));
    };
    const data={draft:'Long: '+('a'.repeat(750))+'\n',versions:Array.from({length:26},(_,i)=>({name:i===0?'A'.repeat(110):'Approved',id:'other'+i,text:'old line\n'+i+'\n'}))};
    await p.locator('#fileInput').setInputFiles({name:'long.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await p.click('[value=replace]');
    await p.waitForFunction(()=>editor.getValue().startsWith('Long:'));
    for (const [width,height] of [[320,260],[320,480],[360,560],[419,420],[421,440],[555,420],[556,420],[640,320],[739,430],[740,450],[800,320],[801,480],[960,450],[961,540],[1024,768],[1440,810]]) {
        await setSize(width,height);
        await check('#navbar button, #in, .CodeMirror',width,height);
        await p.click('#versions-button');
        await check('#versions, #versions header button, #new-version button, #version-name',width,height);
        await p.locator('.version-row').last().click();
        await check('#versions header button, #restore,#diff',width,height);
        assert.equal(await p.locator('#diff').evaluate(el=>el.scrollWidth-el.clientWidth),0);
        if(width===320&&height===260) await shot(p,'tiny-long');
        if(width===740) await shot(p,'narrow-desktop');
        await p.click('#version-close');
        console.log('PASS geometry',width,height);
    }
}
run(async fresh=>{
    const failed=[];
    for(const [name, check, opts] of [['phone',handset,{...devices['Pixel 5'],viewport:{width:320,height:320},deviceScaleFactor:1}],['sizes',geometry,{}]]){
        const p=await fresh(opts);
        try{await check(p)}catch(e){console.error(e);failed.push(name);await shot(p,name+'-failure')}
    }
    assert.deepEqual(failed,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
