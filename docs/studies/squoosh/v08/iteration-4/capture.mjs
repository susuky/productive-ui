import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
const mode = process.argv[2] || 'before';
const out = path.resolve('docs/studies/squoosh/v08/iteration-4');
const build = path.resolve(mode === 'before' ? '.artifacts/v08/squoosh-iteration-4-before/build' : '.artifacts/v08/squoosh-options/build');
const port = 5914;
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2'};
const server = http.createServer(async (req, res) => {
  try {
    const requestPath = new URL(req.url, 'http://localhost').pathname;
    const f = path.join(build, requestPath === '/' || requestPath === '/editor' ? 'index.html' : requestPath);
    const data = await fs.readFile(f);
    res.writeHead(200, {'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control':'no-cache', 'Cross-Origin-Embedder-Policy':'require-corp', 'Cross-Origin-Opener-Policy':'same-origin'});
    res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
});
await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
const browser = await chromium.launch({headless:true, channel:'chrome', args:['--disable-dev-shm-usage']});
const records = [];
const reportName = mode + (process.argv[3] ? '-' + process.argv[3] : '');
const viewports = process.argv[3] ? [[Number(process.argv[3]), Number(process.argv[4])]] : [[1440,900],[390,640],[320,568]];
async function measure(page) {
  return page.evaluate(() => {
    const box = e => e.getBoundingClientRect().toJSON();
    const canvas = document.querySelector('pinch-zoom canvas');
    const image = box(canvas), stage = box(document.querySelector('two-up'));
    const panels = [...document.querySelectorAll('[data-fit-panel]')].map(box);
    const zoom = document.querySelector('pinch-zoom');
    const visibleImage = image.left >= stage.left - 1 && image.right <= stage.right + 1 && image.top >= stage.top - 1 && image.bottom <= stage.bottom + 1;
    const uncovered = panels.every(p => image.right <= p.left + 1 || image.left >= p.right - 1 || image.bottom <= p.top + 1 || image.top >= p.bottom - 1);
    const root = document.documentElement;
    return { image, stage, panels, scale: zoom.scale, x: zoom.x, y: zoom.y, wholeImageInPreview: visibleImage, imageClearOfPanels: uncovered, overflow:root.scrollWidth-innerWidth, fit:document.querySelector('[aria-label="Fit image"]').getAttribute('aria-pressed'), toolbar:box(document.querySelector('[aria-label="Fit image"]').parentElement.parentElement), zoomText:document.querySelector('[aria-label^="Zoom "][aria-label$="edit zoom"]')?.textContent };
  });
}
async function settled(page) { await page.waitForTimeout(600); }
async function capture(page, record, state) {
  await settled(page); record.states[state] = await measure(page);
  await page.screenshot({path:path.join(out, `${mode}-${record.viewport[0]}-${state}.jpg`), type:'jpeg', quality:88, animations:'disabled'});
  console.log(mode, record.viewport[0], state, JSON.stringify(record.states[state]));
  await fs.writeFile(path.join(out, `${reportName}.json`), JSON.stringify(records,null,2)+'\n');
}
try {
  for(const [width,height] of viewports) {
    const context = await browser.newContext({viewport:{width,height}, deviceScaleFactor:1, reducedMotion:'reduce',serviceWorkers:'block',acceptDownloads:true});
    const page = await context.newPage();
    const record = {viewport:[width,height],states:{},errors:[],actionsToWholeImage:null}; records.push(record);
    page.on('pageerror',e=>record.errors.push(e.message));
    await page.goto(`http://127.0.0.1:${port}/`);await page.evaluate(()=>document.fonts.ready);
    const chooserEvent = page.waitForEvent('filechooser');
    await page.getByRole('button',{name:'Choose an image',exact:true}).press('Enter');
    const chooser = await chooserEvent;await chooser.setFiles([]);record.fileChooser='Keyboard Enter opened the real file chooser';
    await page.getByRole('button',{name:/^Large photo/}).click();
    await page.waitForFunction(()=>[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length===2,null,{timeout:90000});
    const dismiss = page.locator('snack-bar button').first();if(await dismiss.isVisible())await dismiss.click();
    await capture(page,record,'initial');
    await page.getByRole('button',{name:'Fit image',exact:true}).click();await capture(page,record,'fit');
    record.correctiveFitWorked=record.states.fit.wholeImageInPreview&&record.states.fit.imageClearOfPanels;
    record.actionsToWholeImage=record.states.initial.wholeImageInPreview&&record.states.initial.imageClearOfPanels?0:record.correctiveFitWorked?1:null;
    if(width<600) await page.getByRole('button',{name:'MozJPEG settings',exact:true}).press('Enter');
    await capture(page,record,'settings');
    const panel=width<600?page.locator('multi-panel > :nth-child(4)'):page.locator('[data-fit-panel]').last();
    const old=await page.locator('a[download]').last().getAttribute('href');
    await panel.locator('input[name=quality]').fill('50');
    await page.waitForFunction(old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a&&a.href.startsWith('blob:')&&a.href!==old},old,{timeout:90000});
    await capture(page,record,'quality50');
    if(width===390){ const event=page.waitForEvent('download');await page.locator('a[download]').last().click();const dl=await event;const file=path.join(out,`${mode}-quality50-photo.jpg`);await dl.saveAs(file);record.download={file:path.basename(file),bytes:(await fs.stat(file)).size,suggestedFilename:dl.suggestedFilename()}; }
    const edit=panel.getByRole('button',{name:/^Edit image/});
    if(await edit.count()){await edit.press('Enter');await capture(page,record,'edit');}
    assert.equal(record.errors.length,0);assert.equal(record.states.initial.overflow,0);
    await fs.writeFile(path.join(out,`${reportName}.json`),JSON.stringify(records,null,2)+'\n');await context.close();
  }
} catch(error){await fs.writeFile(path.join(out,`${mode}-failure.txt`),error.stack+'\n');throw error;}
finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
