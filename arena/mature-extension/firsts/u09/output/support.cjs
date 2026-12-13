const {chromium} = require('playwright');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const site = path.join(__dirname, '../site');
const input = path.join(__dirname, '../input');
const shot = async (page,name) => page.screenshot({path:path.join(__dirname,name+'.png')});
const types = {'.html':'text/html; charset=UTF-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png','.dic':'text/plain; charset=ISO-8859-1','.aff':'text/plain; charset=ISO-8859-1'};
const value = page => page.evaluate(()=>editor.getValue());
const replace = (page, text) => page.evaluate(s=>editor.setValue(s), text);
const picker = async (page,selector,file,touch = false) => {
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), touch ? page.tap(selector) : page.click(selector)]);
    await chooser.setFiles(file);
};
async function download(page,selector,name,method='click') {
    const [download] = await Promise.all([page.waitForEvent('download'),page[method](selector)]);
    const filepath=path.join(__dirname,name ?? download.suggestedFilename());
    await download.saveAs(filepath);
    return {name:download.suggestedFilename(),text:await fs.readFile(filepath,'utf8'),filepath};
}
async function run(test) {
    const server = http.createServer(async(req,res)=>{
        const rel = new URL(req.url,'http://127.0.0.1').pathname.slice('/demo/writing/'.length);
        try {
            const data = await fs.readFile(path.join(site,rel || 'index.html'));
            res.writeHead(200,{'Content-Type':types[path.extname(rel || 'index.html')] || 'text/plain'});
            res.end(data);
        } catch {res.writeHead(404);res.end();}
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const url='http://127.0.0.1:'+server.address().port+'/demo/writing/index.html';
    const errors=[], external=[];
    const pages=[];
    let browser;
    async function open(width=1280,height=760,touch=false,address=url) {
        const context=await browser.newContext({viewport:{width,height},acceptDownloads:true,hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
        await context.route('**/*',route=>{
            const target = route.request().url();
            if (/^https?:/.test(target) && !target.startsWith('http://127.0.0.1:')) {
                external.push(target); return route.abort();
            }
            return route.continue();
        });
        const page=await context.newPage();
        pages.push(page);
        page.setDefaultTimeout(3800);
        page.on('pageerror', e=>{console.log('ERROR',e);errors.push(e.message)});
        page.on('dialog', async d=>{console.log('browser',d.type());await d.accept()});
        page.on('response',r=>{if(r.status()>=400) errors.push(r.url()+' '+r.status());});
        await page.goto(address);
        await page.waitForFunction(()=>typeof editor!=='undefined' && !!CodeMirrorSpellChecker.typo);
        await page.evaluate(()=>document.fonts.ready);
        return page;
    }
    try {
        browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
        await test({open,url,external,errors});
        assert.deepEqual(errors,[]);
        assert.deepEqual(external,[]);
        console.log('PASS no JS errors, external requests or failed assets');
    } catch (e) {
        console.error('FAIL',e);
        for (const page of pages) if (!page.isClosed()) await shot(page,'failed-'+pages.indexOf(page));
        process.exitCode=1;
    } finally {
        if(browser) await browser.close();
        server.close();
    }
}
module.exports = {run,shot,input,path,assert,fs,replace,value,picker,download};
