const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const out = 'output/' + process.argv[2];
fs.mkdirSync(out,{recursive:true});
const original = fs.readFileSync('input/announcement.md', 'utf8');
const approved = original.replace('North Quay release','Approved release').replace('Friday', 'Thursday');
const rewrite = approved.replace('Thursday', 'Saturday').replace('west door.', 'east door.').replace('handoff.', 'report.  ');
const draft = original.replace('North Quay release','North Quay release · 最終稿').replace('Friday, 18:00', 'Friday, 19:15').replace('printed list.  ', 'printed list.').replace('Keep the previous handoff.', 'Include the latest handoff.  ').replace('headcount.\n','headcount.  \n\n🚢 日本語 / 繁體中文  \n');
const editor = p=>p.evaluate(()=>window.editor.getValue());
const stored = p=>p.evaluate(()=>localStorage.getItem('content'));
async function replaceText(p, text, touch=false) {
    if(touch) await p.locator('.CodeMirror').tap();
    else await p.locator('.CodeMirror').click();
    await p.keyboard.press('Control+a');
    if(text) await p.keyboard.insertText(text);
    else await p.keyboard.press('Backspace');
    await p.waitForFunction(text=>window.editor.getValue() === text,text);
}
async function shot(p, label) {
    await p.screenshot({path:out+'/'+label+'.png',animations:'disabled'});
}
async function upload(p, selector, file, touch=false) {
    const chooser = p.waitForEvent('filechooser');
    await p.locator(selector)[touch?'tap':'click']();
    await (await chooser).setFiles(file);
}
async function download(p, selector, filename, touch=false) {
    const event = p.waitForEvent('download');
    await p.locator(selector)[touch?'tap':'click']();
    const file = await event;
    assert.equal(path.extname(file.suggestedFilename()),path.extname(filename));
    await file.saveAs(out+'/'+filename);
    return fs.readFileSync(out+'/'+filename, 'utf8');
}
async function saveBrowser(p,touch=false) {
    await p.locator('#browsersavebutton')[touch?'tap':'click']();
    const btn = p.locator('.sweet-alert .confirm');
    await btn.waitFor();
    await btn[touch?'tap':'click']();
    await p.locator('.sweet-overlay').waitFor({state:'hidden'});
}
async function inView(p,...selectors) {
    const bounds=await p.evaluate(selectors=>selectors.map(s=>{
        const e=document.querySelector(s);
        const b=e.getBoundingClientRect();
        const center=document.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2);
        return {s,x:b.left,y:b.top,w:b.width,h:b.height,inside:b.top>=-1&&b.left>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,reachable:e.contains(center)};
    }),selectors);
    for(const b of bounds) {
        assert.ok(b.inside && b.reachable && b.h > 0,'unreachable '+JSON.stringify(b));
    }
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow');
}
function file(obj, name='versions.json') {
    return {name,mimeType:'application/json',buffer:Buffer.isBuffer(obj)?obj:Buffer.from(JSON.stringify(obj))};
}
module.exports={original,approved,rewrite,draft,editor,stored,replaceText,shot,upload,download,saveBrowser,inView,file,out};
