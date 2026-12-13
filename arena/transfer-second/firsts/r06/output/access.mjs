import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const b=await chromium.launch({args:['--disable-gpu']});
let p;
async function next(width=1360,height=860){
 let ctx=await b.newContext({viewport:{width,height},hasTouch:true});
 p=await ctx.newPage();p.setDefaultTimeout(2400);p.on('pageerror',e=>console.log('error',e));await p.goto('http://127.0.0.1:38606/');await p.evaluate(()=>document.fonts.ready)
}
const tap=s=>p.locator(s).first().tap(),cmd=c=>tap('[data-cmd="'+c+'"]:visible'),edit=id=>tap('.edit[data-id="'+id+'"]');
const data=()=>p.evaluate(()=>work);
async function download(c,file){
 let promise=p.waitForEvent('download');await cmd(c);let d=await promise;await d.saveAs('output/'+file)
}
async function check(name){
 const audit=await p.evaluate(auditInterface);fs.writeFileSync('output/'+name+'.json',JSON.stringify(audit,null,2));
 const axe=await new AxeBuilder({page:p}).analyze();
 console.log(name,'axe',axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target])); 
 for(const factor of [2,{factor:2,includeRoot:false}]){
 await p.evaluate(enlargeText,factor);console.log(name,'200%',await p.evaluate(()=>[innerWidth,document.body.scrollWidth,document.documentElement.scrollWidth]));await p.evaluate(restoreText)
 }
}
try{await next(390,740);await check('phone');await next();await check('desktop')}finally{await b.close()}
