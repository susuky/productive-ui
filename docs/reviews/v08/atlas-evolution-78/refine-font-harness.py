#!/usr/bin/env python3
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4];p=ROOT/'docs/reviews/v08/atlas-evolution-78/worker.cjs';s=p.read_text();a=s.index('async function fonts2x()');b=s.index('async function login(',a)
helper="""async function fonts2x(){return page.evaluate(()=>{
 const targeted=e=>e instanceof HTMLElement&&e.id!=='root'&&(['INPUT','TEXTAREA','SELECT','OPTION'].includes(e.tagName)||[...e.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim()));
 const baseline=new WeakMap(),samples=[];const elements=[...document.querySelectorAll('body *')].filter(targeted);const originals=elements.map(el=>({el,size:parseFloat(getComputedStyle(el).fontSize)}));
 function apply(el,size){baseline.set(el,size);el.style.setProperty('font-size',size*2+'px','important');samples.push({tag:el.tagName,text:(el.innerText||el.getAttribute('aria-label')||el.name||'').slice(0,100),before:size,after:parseFloat(getComputedStyle(el).fontSize),ratio:parseFloat(getComputedStyle(el).fontSize)/size,zoom:getComputedStyle(el).zoom});}
 originals.forEach(x=>apply(x.el,x.size));
 function scaleNew(el){if(!targeted(el)||baseline.has(el))return;const held=[];for(let a=el.parentElement;a;a=a.parentElement)if(baseline.has(a)){held.push([a,a.style.getPropertyValue('font-size'),a.style.getPropertyPriority('font-size')]);a.style.removeProperty('font-size');}const size=parseFloat(getComputedStyle(el).fontSize);held.forEach(([a,value,priority])=>a.style.setProperty('font-size',value,priority));apply(el,size);}
 const observer=new MutationObserver(changes=>{for(const change of changes){if(change.target instanceof HTMLElement)scaleNew(change.target);for(const node of change.addedNodes)if(node instanceof HTMLElement){scaleNew(node);node.querySelectorAll('*').forEach(scaleNew);}}});observer.observe(document.body,{childList:true,subtree:true,characterData:true});window.atlasFontEvidence=samples;
 return {htmlFont:getComputedStyle(document.documentElement).fontSize,rootFont:getComputedStyle(document.querySelector('#root')).fontSize,htmlZoom:getComputedStyle(document.documentElement).zoom,rootZoom:getComputedStyle(document.querySelector('#root')).zoom,textSizes:samples};
});}
"""
s=s[:a]+helper+s[b:];p.write_text(s)
print('True text sizing now also preserves 2x for text nodes replaced during saves/sync; root sizes remain untouched.')
