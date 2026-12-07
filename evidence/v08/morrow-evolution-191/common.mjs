import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {enlargeText,restoreText,observeEnlargedText} from '../skill-cold-186/public-input/skills/productive-ui/scripts/text-enlargement.mjs';
const require=createRequire('/home/nvidia/ping/productive-ui/package.json');
const {chromium}=require('playwright');
export {chromium,enlargeText,restoreText,observeEnlargedText};
export const root='/home/nvidia/ping/productive-ui', out=path.join(root,'evidence/v08/morrow-evolution-191'), artifacts=path.join(root,'.artifacts/morrow-evolution-191');
export const input=JSON.parse(fs.readFileSync(path.join(out,'complete-original-input.json'),'utf8'));
export const launch={headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']};
export const urls={before:'http://127.0.0.1:24404/docs/reviews/v08/morrow-evolution-191/before/',after:'http://127.0.0.1:24404/docs/studies/morrow-press/refinement-1/'};
export const write=(name,value)=>fs.writeFileSync(path.join(out,name),JSON.stringify(value,null,2)+'\n');
export const screenshot=(p,name)=>p.screenshot({path:path.join(out,name+'.png')});
export async function nativeImport(p,file='complete-original-input.json'){
 await p.locator('#workspace-menu summary').click();
 const chooser=p.waitForEvent('filechooser'); await p.locator('#import').click(); await (await chooser).setFiles(path.join(out,file));
 await p.locator('#confirm-import').click(); await p.waitForFunction(()=>!document.querySelector('#import-dialog').open);
}
export async function nativeExport(p,file){
 await p.locator('#workspace-menu summary').click();
 const download=p.waitForEvent('download'); await p.locator('#export').click(); await (await download).saveAs(path.join(out,file));
 return JSON.parse(fs.readFileSync(path.join(out,file),'utf8'));
}
export async function ready(p,url){await p.goto(url);await p.waitForFunction(()=>document.querySelector('#quantity')?.value!=='');}
export const nativeState=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('morrow-press-v1')));
export const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function resetScroll(p){await p.evaluate(()=>{window.scrollTo(0,0);for(const s of ['.job-form','.work-body','.sidebar'])document.querySelector(s)?.scrollTo(0,0);});}
export async function metrics(p){return p.evaluate(()=>{
 const sel=['#quantity','#format','#paper','#ink1','#ink2','#sides','#trim','#due','#status','#notes','#save','#save-message','#total','.specimen','.save-area'];
 const bounds=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right};};
 const controls={};
 for(const s of sel){const e=document.querySelector(s);let r=e.getBoundingClientRect(),l=Math.max(0,r.left),t=Math.max(0,r.top),right=Math.min(innerWidth,r.right),b=Math.min(innerHeight,r.bottom);
 for(let a=e.parentElement;a;a=a.parentElement){const st=getComputedStyle(a),ar=a.getBoundingClientRect();if(/auto|hidden|scroll|clip/.test(st.overflowY)){t=Math.max(t,ar.top);b=Math.min(b,ar.bottom)}if(/auto|hidden|scroll|clip/.test(st.overflowX)){l=Math.max(l,ar.left);right=Math.min(right,ar.right)}}
 const cx=(l+right)/2,cy=(t+b)/2,hit=(b>t&&right>l)?document.elementFromPoint(cx,cy):null;
 controls[s]={...bounds(e),font:getComputedStyle(e).fontSize,visibleHeight:Math.max(0,b-t),fullyInClip:l<=r.left+.5&&t<=r.top+.5&&right>=r.right-.5&&b>=r.bottom-.5,centerUncovered:!!hit&&(e===hit||e.contains(hit)),position:getComputedStyle(e).position,display:getComputedStyle(e).display};
 }
 const save=[document.querySelector('.save-area'),document.querySelector('#save')].filter(e=>getComputedStyle(e).position==='sticky'&&getComputedStyle(e).display!=='contents');
 const stickyTop=Math.min(innerHeight,...save.map(e=>e.getBoundingClientRect().top));
 const footprint=stickyTop<innerHeight?innerHeight-Math.max(0,stickyTop):0;
 return {innerWidth,innerHeight,outerWidth,outerHeight,dpr:devicePixelRatio,rootFont:getComputedStyle(document.documentElement).fontSize,scrollWidth:document.documentElement.scrollWidth,controls,stickyFootprint:footprint,usableEditingHeight:innerHeight-footprint,scrolls:{window:scrollY,form:document.querySelector('.job-form').scrollTop,work:document.querySelector('.work-body').scrollTop,rail:document.querySelector('.sidebar').scrollTop}};
 });}
export async function traversal(p,selector){
 await resetScroll(p);const initial=await metrics(p);await p.locator(selector).scrollIntoViewIfNeeded();const end=await metrics(p);
 const movement=Object.keys(initial.scrolls).reduce((n,k)=>n+Math.abs(end.scrolls[k]-initial.scrolls[k]),0);
 return {selector,scrollMovementCSSpx:movement,initial:initial.controls[selector],end:end.controls[selector],scrolls:end.scrolls,stickyFootprint:end.stickyFootprint,usableEditingHeight:end.usableEditingHeight};
}
