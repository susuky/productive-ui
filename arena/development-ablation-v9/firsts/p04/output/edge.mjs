import {run} from './session.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const key=process.argv[2]
const initial=JSON.parse((await readFile('input/product/sample.js','utf8')).replace(/^const sample = /,''))
await run('site',async session=>{
const {p,act,snap,url}=await session(320,480)
p.setDefaultTimeout(2500)
const shot=async name=>{await p.waitForTimeout(260);await snap(key+'-'+name)}
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)))
const test=async title=>{
console.log(new Date(),title,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('dialog[open]')?.scrollWidth,document.querySelector('#results').scrollWidth]))
await shot(title)
}
try{
await act('#newLoan');await p.fill('#find','Jamie');await act('.option:has-text("M-007")')
await p.setViewportSize({width:320,height:273});await p.fill('#find','drill')
await test('low')
await act('.option:has-text("T-003")')
await test('short')
await p.setViewportSize({width:320,height:480})
await act('#review');await p.fill('#note','Lease #77')
const other=await p.context().newPage();await other.goto(url)
await other.click('#newLoan');await other.fill('#find','M-012');await other.press('#find','Enter')
await other.fill('#find','T-003');await other.press('#find','Enter');await other.click('#review');await other.click('#submitLoan')
await p.waitForSelector('#basket .error');await test('taken')
assert.ok(await p.isDisabled('#submitLoan'))
await act('.remove');await act('#asset');await p.fill('#find','T-002');await act('.option:has-text("T-002")')
await act('#review');assert.equal(await p.inputValue('#note'),'Lease #77');await act('#submitLoan');await p.waitForSelector('[data-loan=L-010]')
await other.waitForSelector('[data-loan=L-010]')
await other.close()
console.log('Concurrent unavailable tool removed and corrected, second tab read new loan')
await p.reload();await act('#filesButton')
const fixture=structuredClone(initial)
const tool=fixture.assets[15], member=fixture.members[7], loan=fixture.loans[0]
tool.id=loan.items[0].assetId='TAG-0000000000000001';tool.name='Garden fork, stainless steel · long handle'
member.id=loan.memberId='MEMBER-1234567890';member.name='陳雨安 / Alexandria Thompson'
loan.id='NORTHBANK-2026-001';loan.note='長備註 '.repeat(15)
await p.setInputFiles('#upload',{name:'long.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))})
await p.waitForSelector('#files',{state:'hidden'});await test('long')
await act('[data-loan=NORTHBANK-2026-001] .return >> nth=0')
await p.waitForSelector('#undo:enabled');await test('after-long')
await act('#undo');await p.waitForSelector('#undo:disabled');assert.deepEqual(await state(),fixture)
await act('#newLoan');await p.fill('#find','Thompson');await test('long-member');await act('.option');await test('long-tool')
}catch(e){await test('error');console.error(e);process.exitCode=1}
})
