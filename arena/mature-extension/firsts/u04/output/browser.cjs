const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const assert = require('node:assert/strict');

module.exports = async function run(name, test) {
    const directory = path.resolve('output', name);
    fs.mkdirSync(directory, { recursive: true });
    const site = path.resolve('site');
    const prefix = '/local/notes/';
    const server = http.createServer((req, res) => {
        const file = path.resolve(site, req.url.split('?')[0].slice(prefix.length) || 'index.html');
        if (!file.startsWith(site + '/') || !fs.existsSync(file)) return res.writeHead(404).end();
        const type = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.woff2':'font/woff2', '.png':'image/png'}[path.extname(file)] || 'text/plain';
        res.writeHead(200, {'content-type':type});
        fs.createReadStream(file).pipe(res);
    });
    await new Promise(ok => server.listen(0, '127.0.0.1', ok));
    const origin = 'http://127.0.0.1:' + server.address().port;
    const url = origin + prefix + 'index.html';
    let browser;
    const checks = [], errors = [], pages = [];
    const record = (check, outcome = 'passed') => { checks.push({check, outcome}); console.log(check, outcome); };
    async function create(width = 1340, height = 824, mobile = false, startUrl = url) {
        const page = await browser.newPage({viewport: {width, height}, isMobile: mobile, hasTouch: mobile, acceptDownloads: true});
        pages.push(page);
        page.setDefaultTimeout(3500);
        page.on('pageerror', e => { console.log(String(e)); errors.push(e.stack); });
        page.on('dialog', d => d.accept());
        page.on('response', res => { if (!res.ok()) errors.push(res.status() + ' ' + res.url()); });
        await page.route('**/*', route => {
            if (route.request().url().startsWith(origin + '/')) return route.continue();
            errors.push('External request ' + route.request().url());
            return route.abort();
        });
        await page.goto(startUrl, {waitUntil:'networkidle'});
        return page;
    }
    const shot = async (page, label) => page.screenshot({path:path.join(directory, label + '.png'), animations:'disabled'});
    const file = async (page, trigger, data) => {
        const choice = page.waitForEvent('filechooser');
        await page.locator(trigger).click();
        await (await choice).setFiles(data);
    };
    async function download(page, trigger, label) {
        const next = page.waitForEvent('download');
        await page.locator(trigger).click();
        const d = await next;
        const dest = path.join(directory, label + '-' + d.suggestedFilename());
        await d.saveAs(dest);
        return fs.readFileSync(dest,'utf8');
    }
    const open = (page, data) => file(page, '#openbutton', data);
    async function write(page, value) {
        await page.locator('.CodeMirror').click({position:{x:70,y:50}});
        await page.keyboard.press('Control+a');
        if (value) await page.keyboard.insertText(value);
        else await page.keyboard.press('Backspace');
        await page.waitForTimeout(160);
    }
    async function save(page, name) {
        if (!await page.locator('#versions').isVisible()) await page.locator('#versions-button').click();
        await page.getByLabel('Version name').fill(name);
        await page.locator('#save-version').click();
    }
    async function snapshot(page, label) {
        if (await page.locator('#versions').isVisible()) return JSON.parse(await download(page, '#export-versions', label));
        await page.locator('#savebutton').click();
        return JSON.parse(await download(page, '#saveas-json', label));
    }
    try {
        browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
        await test({name,directory,url,create,shot,file,download,open,write,save,snapshot,record,assert,fs,path});
        assert.deepEqual(errors, []);
        record('零頁面例外、HTTP 錯誤與外站請求');
    } catch (e) {
        console.log(e.stack);
        record(e.message, 'failed');
        for (const [i,page] of pages.entries()) {
            if (page.isClosed()) continue;
            await shot(page, 'failure-' + i).catch(() => {});
        }
        process.exitCode = 1;
    } finally {
        fs.writeFileSync(path.join(directory,'checks.json'), JSON.stringify({checks,errors}, null, 2));
        if (browser) await browser.close();
        server.close();
    }
};
