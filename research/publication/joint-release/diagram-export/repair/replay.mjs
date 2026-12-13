import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
const here = path.relative(process.cwd(),path.dirname(fileURLToPath(import.meta.url)));
const folder = path.join(here, process.argv[2]);
const exporter = process.argv[3] || 'skills/productive-ui/scripts/export-diagram.mjs';
const input = name => path.join(here,'inputs',name);
const read = file => fs.readFile(file,'utf8');
const report = [], commands = [];
const brand = await read(input('brand.css'));
const repeat = path.join(folder,'repeat');
await fs.mkdir(repeat,{recursive:true});
await fs.copyFile(input('brand.css'),path.join(repeat,'styles.css'));
const browser = await chromium.launch({headless:true,args:['--disable-gpu']});
try {
  for (const [id,mode,width,css] of [
    ['repeat-1000','native',1000,path.join(repeat,'styles.css')],
    ['repeat-1280','native',1280,path.join(repeat,'styles.css')],
    ['wide','rendered',1000,input('brand.css')],
    ['plain','rendered',1280,null],
    ['mobile','native',320,input('brand.css')]
  ]) {
    const out = id.startsWith('repeat') ? repeat : path.join(folder,id);
    const args = [exporter,input(mode+'.json'),'--out',out,'--title','預約館藏與跨館調閱','--caption','有書時通知取件，缺書時改申請館際調閱。','--audience','給竹風書房值班館員','--lang','zh-Hant','--page',mode==='rendered'?'1':'0','--width',String(width)];
    if (css) args.push('--css',css);
    commands.push('node '+args.join(' '));
    const stdout = execFileSync(process.execPath,args,{encoding:'utf8'});
    await fs.writeFile(path.join(folder,id+'.stdout.json'),stdout);
    if (id==='repeat-1000') await fs.cp(out,path.join(folder,id),{recursive:true});
    const manifest = JSON.parse(await read(path.join(out,'delivery.json')));
    const png = await fs.readFile(path.join(out,'figure.png'));
    const source = await read(input(mode==='rendered'?'wide.svg':'compact.svg'));
    const stylesheet = manifest.outputs.find(name=>name.endsWith('.css'));
    const styles = await read(path.join(out,stylesheet));
    const files = await fs.readdir(out);
    const item = {id,width,files,stylesheet,
      inputCharacters:css?(await read(css)).length:null,
      brandIntact:!css || await read(css)===brand,
      brandApplied:!css || styles.endsWith(brand),
      widths:[...styles.matchAll(/main\{max-width:(\d+)px/g)].map(m=>Number(m[1])),
      svgText:source===await read(path.join(out,'diagram.svg')),
      stdoutMatches:JSON.stringify(JSON.parse(stdout))===JSON.stringify(manifest),
      outputsPresent:manifest.outputs.every(name=>files.includes(name)),
      pngSize:[png.readUInt32BE(16),png.readUInt32BE(20)],
      html:[]};
    for (const view of new Set([width,320])) {
      const page = await browser.newPage({viewport:{width:view,height:700}});
      await page.goto(pathToFileURL(path.join(out,'index.html')).href);
      await page.evaluate(async()=>{await document.fonts.ready;await document.querySelector('img').decode()});
      const state = await page.evaluate(()=>{
        const el = s => document.querySelector(s), all = s=>[...document.querySelectorAll(s)];
        const viewport = el('.diagram-viewport'), main = el('main');
        return {
          viewport:innerWidth,main:main.getBoundingClientRect().width,
          styles:el('link[rel=stylesheet]').getAttribute('href'),titleColor:getComputedStyle(el('h1')).color,
          figureWidth:viewport.clientWidth,imageWidth:el('img').getBoundingClientRect().width,
          pageWidth:document.documentElement.scrollWidth,orderFirst:el('details').offsetTop < el('figure').offsetTop,
          nested:all('.event-group .event-group').length,
          events:all('[data-event-index]').map(n=>[n.dataset.eventIndex,n.dataset.eventKind]),
          labels:all('.event-message,.branch-heading').map(n=>n.lastChild.textContent),
          routes:all('.event-route').map(n=>[n.firstElementChild.innerText,n.lastElementChild.innerText])
        };
      });
      const shot = suffix => page.screenshot({path:path.join(folder,id+'-'+view+suffix+'.png'),fullPage:true});
      await shot('');
      if (state.imageWidth>state.figureWidth) {
        state.scrollRight = await page.locator('.diagram-viewport').evaluate(n=>{n.scrollLeft=n.scrollWidth;return n.scrollLeft});
        await shot('-right');
      }
      await page.locator('summary').click();
      state.collapsed = !(await page.locator('.event-message').first().isVisible());
      await page.locator('summary').click();
      state.expanded = await page.locator('.event-message').first().isVisible();
      await page.locator('figcaption a').click();
      state.original = page.url()===pathToFileURL(path.join(out,'diagram.svg')).href && await page.locator('svg').count()===1;
      item.html.push(state);
      await page.close();
    }
    report.push(item);
    console.log(id, JSON.stringify({inputCharacters:item.inputCharacters,brandIntact:item.brandIntact,stylesheet,widths:item.widths,main:item.html[0].main,png:item.pngSize,scroll:item.html[0].scrollRight}));
  }
} finally { await browser.close() }
await fs.writeFile(path.join(folder,'checks.json'),JSON.stringify(report,null,2)+'\n');
await fs.writeFile(path.join(folder,'commands.txt'),commands.join('\n')+'\n');
