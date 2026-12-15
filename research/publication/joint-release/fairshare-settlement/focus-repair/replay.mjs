import assert from 'node:assert/strict'
import {readFile, writeFile} from 'node:fs/promises'
import {browser, origin, work, done} from '../../../../../scripts/work-products/helpers.mjs'
import {enlargeText} from '../../../../../skills/productive-ui/scripts/text-enlargement.mjs'

const before = process.argv.includes('--before')
const original = await readFile(new URL('./before-app.js', import.meta.url), 'utf8')
const modes = [
  [1360,800,null,'desktop'],
  [320,480,null,'320'], [390,640,null,'390'],
  [320,480,2,'320root'], [390,640,2,'390root'],
  [320,480,{factor:2, includeRoot:false},'320text'], [390,640,{factor:2, includeRoot:false},'390text']
]
async function run([width,height,scale,id]) {
  const context = await browser.newContext({viewport:{width,height}, hasTouch:width<600})
  const page = await context.newPage()
  if (before) await page.route('**/apps/fairshare/app.js', route => route.fulfill({body:original,contentType:'text/javascript'}))
  const press = key => page.keyboard.press(key)
  const resize = async () => { if(scale) await page.evaluate(enlargeText,scale) }
  const button = name => page.getByRole('button',{name,exact:true})
  const field = name => page.getByRole('textbox',{name,exact:true})
  const focus = async locator => {
    for(let n=0;n<80;n++) {
      if(await locator.evaluate(el=>el===document.activeElement)) return
      await press('Tab')
    }
    throw Error('Cannot reach '+locator)
  }
  const act = async name => {await focus(button(name)); await press('Enter')}
  const enter = async (locator,value) => {
    await focus(locator)
    await press('Control+a')
    await page.keyboard.insertText(value)
  }
  const steps=[]
  const observe = async (label,expected) => {
    await page.waitForTimeout(550)
    const measure = () => page.evaluate(() => {
      const el=document.activeElement
      const r=el.getBoundingClientRect()
      const center=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
      return {id:el.id,top:r.top,bottom:r.bottom,scrollY,
        ring:el.matches(':focus-visible'),hit:el.contains(center),
        visible:r.top>=0&&r.bottom<=innerHeight,overflow:document.documentElement.scrollWidth-innerWidth}
    })
    const returned=await measure()
    if(id==='320root')await page.screenshot({path:work+'/'+label+'.png'})
    await press('Tab')
    await page.waitForTimeout(150)
    const next=await measure()
    await press('Shift+Tab')
    const back=await measure()
    steps.push({label,expected,returned,next,back})
  }
  try {
    await page.goto(origin+'/apps/fairshare/')
    await page.evaluate(()=>document.fonts.ready)
    await resize()
    await act('Start a receipt')
    await resize()
    await enter(field('Receipt name'),'小酌')
    const currency=page.getByLabel('Currency',{exact:true})
    await focus(currency)
    await press('Home')
    const index=await currency.evaluate(el=>[...el.options].findIndex(o=>o.textContent==='TWD'))
    for(let i=0;i<index;i++)await press('ArrowDown')
    await press('Enter')
    await enter(field('Diner name').nth(0),'阿青')
    await enter(field('Diner name').nth(1),'小雨')
    await act('Start receipt')
    await observe('start','add')
    await resize()
    await act('+ Add item')
    await resize()
    await enter(field('Dish or shared cost'),'飲料')
    await enter(field('Price · TWD'),'360')
    await act('Add item')
    await observe('item','add')
    await resize()
    await act('+ Discount NT$0.00')
    await resize()
    await enter(field('Discount'),'40')
    await act('Apply discount')
    await observe('discount','discount')
    const total=await page.textContent('#net')
    assert.equal(total,'NT$320.00')
    console.log(id,steps.map(({label,returned:r})=>label+' '+r.top+'–'+r.bottom+' scroll '+r.scrollY+' '+(r.visible&&r.hit&&r.ring?'visible':'outside')).join(' | '))
    return {id,width,height,scale,total,steps}
  } finally {await context.close()}
}
try {
  const runs=await Promise.all(modes.map(run))
  await writeFile(work+'/focus.json',JSON.stringify({browser:browser.version(),before,runs},null,2)+'\n')
  if(!before)for(const run of runs)for(const {label,expected,returned:r,back} of run.steps) {
    assert.equal(r.id,expected)
    assert.equal(back.id,expected)
    assert(r.ring&&r.hit&&r.visible&&!r.overflow,run.id+' '+label)
  }
} finally {await done()}
