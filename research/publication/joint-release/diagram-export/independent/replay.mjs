import { readFile, writeFile, mkdir, readdir, copyFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'

const dir = path.relative(process.cwd(), fileURLToPath(new URL('.', import.meta.url)))
const join = (...pieces) => path.join(dir,...pieces)
const file = (location) => pathToFileURL(path.resolve(location)).href
const json = data => JSON.stringify(data, null, 2) + '\n'
const read = p => readFile(p, 'utf8')
for (const name of ['inputs', 'deliveries', 'screens']) await mkdir(join(name), {recursive:true})
const brand = `/* 竹風書房 · 讀者服務 */
:root { --paper:#f4f8ff; --ink:#142d55; --muted:#43546f; --line:#c5d4ed; }
body { font-family:"Noto Sans CJK TC",sans-serif; }
h1 { color:#233b78; font-family:"Noto Serif CJK TC",serif; font-weight:600; }
.event-group { background:#e6efff; border-color:#164cb1; }
.event-group .event-group { background:#fcfdff; }
.event-arrow, figcaption a { color:#a12e17; }
@media(max-width:400px) {
  h1 { color:#2049a2; }
  .event-step { padding-inline-start:14px; }
}
`
await writeFile(join('inputs','brand.css'),brand)
const actors = [
  {id:'R',native_record:{description:'預約讀者'}},
  {id:'B',native_record:{description:'竹風書房借閱櫃台'}},
  {id:'L',native_record:{description:'館際調閱中心'}}
]
const texts = {
  first:'預約《沿岸散步》\n預計週五到館取書',
  notify:'確認保留至週五 18:00\n到館時請出示借閱證',
  wait:'申請調閱\n優先調撥新竹館藏',
  reply:'已排入等候名單'
}
const actions = [
  ['SOLID','R','B',texts.first],
  ['ALT_START',null,null,'館內有書'],
  ['OPT_START',null,null,'已訂閱到館通知'],
  ['DOTTED','B','R',texts.notify],
  ['OPT_END',null,null,''],
  ['ALT_ELSE',null,null,'館內缺書'],
  ['SOLID','B','L',texts.wait],
  ['DOTTED','L','B',texts.reply],
  ['ALT_END',null,null,'']
]
const events=actions.map(([kind,from,to,message],index)=>({index,kind,native_record:{from,to,message}}))
const sequence={participants:actors,events}
const render = width => {
  const x=[102, width/2, width-102]
  const arr=(a,b,y,label)=>`<path d="M ${x[a]} ${y} H ${x[b]}" stroke="#18447d" ${a>b?'stroke-dasharray="6 4"':''} stroke-width="2" marker-end="url(#tip)"/><text x="${(x[a]+x[b])/2}" y="${y-32}">${label.split('\n').map((line,index)=>`<tspan x="${(x[a]+x[b])/2}" dy="${index?21:0}">${line}</tspan>`).join('')}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="454" viewBox="0 0 ${width} 454">
  <defs><marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#18447d"/></marker></defs>
  <rect width="100%" height="100%" fill="#fff"/>
  <g fill="#142d55" font-family="Noto Sans CJK TC,sans-serif" font-size="16" text-anchor="middle">
  ${actors.map(({native_record},i)=>`<rect x="${x[i]-92}" y="12" width="184" height="44" rx="6" fill="#e6efff"/><text x="${x[i]}" y="40">${native_record.description}</text><path d="M${x[i]} 56 V434" stroke="#8b9bb5" stroke-dasharray="4 4"/>`).join('\n  ')}
  ${arr(0,1,122,texts.first)}
  <rect x="8" y="136" width="${width-16}" height="302" rx="6" fill="none" stroke="#6984a6"/>
  <text x="20" y="160" text-anchor="start" font-weight="bold">館內有書</text>
  <rect x="20" y="171" width="${width/2+55}" height="99" fill="none" stroke="#95a6ba"/>
  <text x="30" y="194" text-anchor="start" fill="#486184">可選 · 已訂閱到館通知</text>
  ${arr(1,0,255,texts.notify)}
  <path d="M8 282 H${width-8}" stroke="#8b9bb5" stroke-dasharray="3 3"/>
  <text x="20" y="308" text-anchor="start" font-weight="bold">館內缺書</text>
  ${arr(1,2,351,texts.wait)}
  ${arr(2,1,413,texts.reply)}
  </g>
</svg>\n`.replaceAll('\n','\r\n')
}
const compact = render(810), wide = render(1180)
await writeFile(join('inputs','compact.svg'),compact)
await writeFile(join('inputs','wide.svg'),wide)
await writeFile(join('inputs','native.json'),json({pages:[{index:0,native_svg:compact,sequence}]}))
await writeFile(join('inputs','rendered.json'),json({pages:[{index:1,rendered_svg:join('inputs','wide.svg'),sequence}]}))
const exporter='skills/productive-ui/scripts/export-diagram.mjs'
const versions = {node:process.version}
const instructions=[]
const title='預約館藏與跨館調閱', caption='有書時通知取件，缺書時改申請館際調閱。', audience='給竹風書房值班館員'
function run(id,source,width,css) {
  const index = Number(source==='rendered')
  const out=join('deliveries',id)
  const args=[exporter,join('inputs',source+'.json'),'--out',out,'--title',title,'--caption',caption,'--audience',audience,'--lang','zh-Hant','--page',String(index),'--width',String(width)]
  if (css) args.push('--css',css)
  instructions.push('node '+args.map(v=>v.includes(' ')?JSON.stringify(v):v).join(' '))
  const report=JSON.parse(execFileSync(process.execPath,args,{encoding:'utf8'}))
  return {id,out,source,index,width,css,report}
}
const branded = join('inputs','brand.css')
const deliveries = [
  run('native','native',1000,branded),
  run('rendered','rendered',1000,branded),
  run('plain','rendered',1280,null),
  run('mobile','native',320,branded)
]

// A designer may already keep a stylesheet named styles.css in the publication folder.
// Use only a fresh copy of the fixture CSS in the designated review workspace.
const reout = join('deliveries','repeat')
await mkdir(reout,{recursive:true})
const ownStyle = path.join(reout,'styles.css')
await copyFile(branded,ownStyle)
instructions.push('mkdir -p '+reout, 'cp '+branded+' '+ownStyle)
const first = run('repeat','native',1000,ownStyle)
const firstStyle = await read(ownStyle)
await mkdir(join('first-export'),{recursive:true})
for (const item of ['delivery.json', ...first.report.outputs]) await copyFile(path.join(reout,item),join('first-export',item))
const again = run('repeat','native',1280,ownStyle)
const secondStyle = await read(ownStyle)
deliveries.push(again)
await writeFile(join('commands.txt'),instructions.join('\n')+'\n')
const output = {versions, assignments:[], repeat:{inputCharacters:brand.length,afterFirst:firstStyle.length,afterSecond:secondStyle.length,cssMaxWidths:[...secondStyle.matchAll(/main\{max-width:(\d+)px/g)].map(m=>Number(m[1]))}}
const browser = await chromium.launch({headless:true})
versions.chromium=browser.version()
const ordered = actions.filter(([kind])=>!kind.endsWith('_END')).map(a=>a[3])
const names = id=>actors.find(a=>a.id===id)?.native_record.description
const expectedRoutes = actions.filter(([,from])=>from).map(([,from,to])=>[names(from),names(to)])
try{
  for (const {id,out,source,index,width,css,report} of deliveries) {
    const expected = source==='native'?compact:wide
    const files=(await readdir(out)).sort()
    const manifest=JSON.parse(await read(path.join(out,'delivery.json')))
    const png=await readFile(path.join(out,'figure.png'))
    const pngSize=[png.readUInt32BE(16),png.readUInt32BE(20)]
    const style=await read(path.join(out,'styles.css'))
    const data={
      id,width,files,pngSize,
      checks:{
        originalSvgText:expected===await read(path.join(out,'diagram.svg')),
        manifestComplete:json([...manifest.outputs,'delivery.json'].sort())===json(files),
        stdoutAsManifest:json(report)===json(manifest),
        metadata:manifest.page===index&&manifest.title===title&&manifest.caption===caption&&manifest.sequence.events===actions.length&&manifest.sequence.participants===actors.length,
        size2x:pngSize[0]===2*width,
        cssKept:css?style.endsWith(brand):!style.includes('竹風書房')
      },
      views:[]
    }
    output.assignments.push(data)
    const widths = width===320?[320]:[width,320]
    for (const viewport of widths) {
      const phone=viewport===320
      const p=await browser.newPage({viewport:{width:viewport,height:700}})
      try {
        await p.goto(file(path.join(out,'index.html')))
        await p.evaluate(async()=>{await document.fonts.ready; await document.querySelector('img').decode()})
        const shot=join('screens',id+'-'+viewport+'.png')
        await p.screenshot({path:shot,fullPage:true})
        const state=await p.evaluate(()=>{
          const el=selector=>document.querySelector(selector)
          const all=selector=>[...document.querySelectorAll(selector)]
          const wrapper=el('.diagram-viewport'), main=el('main'), img=el('img')
          const details=el('details')
          const rect=element=>element.getBoundingClientRect()
          const eventLabels = all('.event-message,.branch-heading').map(n=>n.classList.contains('event-message')?n.innerText:n.lastChild.textContent)
          const visible = n=>n.getBoundingClientRect().height>0
          return {
            lang:document.documentElement.lang, title:el('h1').innerText, titleColor:getComputedStyle(el('h1')).color,
            bodyColor:getComputedStyle(document.body).backgroundColor,
            mainWidth:rect(main).width,
            pageWidth:document.documentElement.scrollWidth, css:all('link[rel=stylesheet]').map(e=>e.getAttribute('href')),
            viewportWidth:wrapper.clientWidth, svgWidth:wrapper.scrollWidth, imageReady:img.complete&&img.naturalWidth>0,
            visibleImage:visible(img), figureAfterOrder:rect(el('figure')).y>rect(details).y, expanded:details.open,
            eventLabels, routes:all('.event-route').map(n=>[n.firstElementChild.innerText,n.lastElementChild.innerText]),
            observedEvents:all('[data-event-index]').map(n=>[Number(n.dataset.eventIndex),n.dataset.eventKind]),
            nested:all('.event-group .event-group').length,
            visibleCount:all('.event-message,.branch-heading').filter(visible).length,
            offscreen:all('h1,header p,.event-message,.event-route,.branch-heading,figcaption').filter(n=>rect(n).left<0||rect(n).right>window.innerWidth+.01||n.scrollWidth>n.clientWidth+1).map(n=>n.innerText),
            orderTop:rect(details).top, figureTop:rect(el('figure')).top, captionLink:el('figcaption a').innerText
          }
        })
        const checks={
          langAndTitle:state.lang==='zh-Hant'&&state.title===title,
          externalCSS:json(state.css)===json(['styles.css']),
          brandColor:state.titleColor===(css?(phone?'rgb(32, 73, 162)':'rgb(35, 59, 120)'):'rgb(23, 60, 53)'),
          expectedBodyColor:state.bodyColor===(css?'rgb(244, 248, 255)':'rgb(250, 248, 242)'),
          requestedWidth:state.mainWidth===viewport,
          eventLabelsAndBreaks:json(state.eventLabels)===json(ordered),
          aliases:json(state.routes)===json(expectedRoutes),
          records:json(state.observedEvents)===json(actions.map(([k],i)=>[i,k])),
          allVisible:state.visibleCount===ordered.length&&state.expanded&&state.nested===1,
          responsive:state.visibleImage===!phone&&state.figureAfterOrder===phone&&state.imageReady,
          noTextOverflow:state.pageWidth<=viewport&&state.offscreen.length===0
        }
        if (!phone) {
          checks.fullNativeInStaticFigure=state.svgWidth<=state.viewportWidth
          if(!checks.fullNativeInStaticFigure) {
            const scroll=await p.locator('.diagram-viewport').evaluate(n=>{n.scrollLeft=n.scrollWidth;return n.scrollLeft})
            checks.canScrollRight=scroll===state.svgWidth-state.viewportWidth
            await p.screenshot({path:join('screens',id+'-'+viewport+'-right.png'),fullPage:true})
          }
        }
        await p.locator('summary').click()
        const hidden=!(await p.locator('.event-message').first().isVisible())
        await p.locator('summary').click()
        checks.flowToggle=hidden&&await p.locator('.event-message').first().isVisible()
        await p.locator('figcaption a').click()
        checks.openDiagram=p.url()===file(path.join(out,'diagram.svg'))&&await p.locator('svg').count()===1
        if(phone&&['native','rendered'].includes(id)) {
          await p.setViewportSize({width:source==='native'?810:1180,height:454})
          await p.screenshot({path:join('screens',id+'-original.png')})
        }
        data.views.push({viewport,checks,state})
      }finally{await p.close()}
    }
  }
}finally{await browser.close()}
output.repeat.brandSheetKept=firstStyle===brand
output.repeat.secondWidth=output.assignments.find(a=>a.id==='repeat').views[0].state.mainWidth
output.failures=output.assignments.flatMap(a=>[...Object.entries(a.checks).filter(([,v])=>!v).map(([k])=>a.id+':'+k),...a.views.flatMap(v=>Object.entries(v.checks).filter(([,ok])=>!ok).map(([k])=>a.id+'/'+v.viewport+':'+k))])
if(!output.repeat.brandSheetKept)output.failures.push('repeat:brandSheetKept')
await writeFile(join('checks.json'),json(output))
console.log(json({versions, failures:output.failures, repeat:output.repeat, views:output.assignments.map(a=>[a.id,a.pngSize,a.views.map(v=>[v.viewport,v.state.mainWidth,v.state.svgWidth,v.state.viewportWidth])])}))

