import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";
import * as esbuild from "./node_modules/esbuild/lib/main.js";
import {chromium} from "../../../node_modules/playwright/index.mjs";

const here=path.dirname(fileURLToPath(import.meta.url));
const build=await esbuild.build({entryPoints:[path.join(here,"fixture.jsx")],bundle:true,write:false,format:"iife",platform:"browser",minify:true,define:{"process.env.NODE_ENV":'"production"'}});
const bundle=build.outputFiles[0].text;
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Motion tooling probes</title><style>body{margin:16px;font:16px/1.5 system-ui;background:#f7f5ef;color:#163430}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px}section{min-width:0;border-top:2px solid #147b75;padding:12px 0}button,input{font:inherit;margin:4px 4px 4px 0}button{padding:6px}.track{height:38px;width:260px;margin:10px 0;background:#e7e8df}.marker{width:70px;height:32px;background:#147b75;color:white;font-size:12px}#anime-box{width:30px;height:30px;background:#da7553}#baseline{width:40px;height:24px;background:#147b75}li{padding:2px}output{display:block}</style><h1>Library capability probes</h1><main><div id="react"></div><section id="anime"><h2>Sequenced drawing</h2><svg viewBox="0 0 240 80" width="260" height="90"><path id="draw-path" d="M 10 60 L 120 10 L 230 60" fill="none" stroke="#147b75" stroke-width="4"/></svg><div id="anime-box"></div></section><section><h2>Editable scene</h2><div id="canvas"></div><h2>Existing Web Animations</h2><div id="baseline"></div></section></main></html>`;
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||"chrome",headless:true});
const results={versions:{motion:"15.0.2",animejs:"5.0.1",konva:"10.14.0",react:"19.3.1"},browser:browser.version(),checks:[],observations:[],errors:[]};
function check(name,actual,expected,predicate){const ok=predicate?predicate(actual):JSON.stringify(actual)===JSON.stringify(expected);results.checks.push({name,ok,actual,expected});return ok;}
async function fresh(reducedMotion="no-preference",width=1440){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion});
 const page=await context.newPage();page.on("pageerror",e=>results.errors.push(e.message));
 await page.setContent(html);await page.addScriptTag({content:bundle});
 await page.waitForFunction(()=>window.fixtureReady&&window.motionReady);
 return {context,page};
}
try{
 let {context,page}=await fresh();
 const continuity=await page.evaluate(()=>window.baselineProbe());
 check("existing WAAPI interrupted position is continuous",continuity,"difference < 0.5px",v=>Math.abs(v.before-v.after)<0.5);
 await page.click("#reverse");await page.waitForFunction(()=>document.querySelector("#motion-list li").textContent==="Gamma");
 check("React keyed DOM order commits during layout animation",await page.locator("#motion-list li").allTextContents(),["Gamma","Beta","Alpha"]);
 const layoutTransforms=await page.locator("#motion-list li").evaluateAll(es=>es.map(e=>getComputedStyle(e).transform));results.observations.push({name:"layout intermediate transforms",value:layoutTransforms});
 await page.click("#reverse");await page.waitForFunction(()=>document.querySelector("#motion-list li").textContent==="Alpha");
 check("React layout retarget retains three keyed records",await page.locator("#motion-list li").allTextContents(),["Alpha","Beta","Gamma"]);
 await page.locator("#presence-panel input").fill("Edited note — 保留草稿");
 await page.click("#presence");await page.waitForFunction(()=>document.getElementById("presence-state").textContent==="false");
 check("React exit retains painted node and marks it inert",await page.locator("#presence-panel").evaluate(e=>({retained:!!e,inert:e.inert})),{retained:true,inert:true});
 await page.click("#presence");await page.waitForFunction(()=>document.getElementById("presence-state").textContent==="true");
 check("React reenter removes inert and retains input",await page.locator("#presence-panel").evaluate(e=>({inert:e.inert,value:e.querySelector("input").value})),{inert:false,value:"Edited note — 保留草稿"});
 const anime=await page.evaluate(()=>window.animeProbe.seek(400));
 check("Anime overlapping timeline controls object and DOM",anime,"progress=100, duration=600, x=70px, opacity=0.7",v=>v.progress===100&&v.duration===600&&v.transform.includes("70px")&&Math.abs(Number(v.opacity)-0.7)<0.001);
 results.observations.push({name:"Anime timeline sampled at 400ms",value:anime});
 const restored=await page.evaluate(()=>window.animeProbe.revert());
 check("Anime scope reverts authored box styles",restored.style,null,v=>v===null||v==="");
 check("Konva hit graph chooses top overlapping node",await page.evaluate(()=>window.konvaProbe.hit(50,60)),"block");
 const box=await page.locator("#canvas").boundingBox();await page.mouse.click(box.x+50,box.y+60);
 check("Konva real pointer event reaches top shape",await page.evaluate(()=>window.konvaProbe.state().clicks),["block"]);
 await page.evaluate(()=>window.konvaProbe.lower());
 check("Konva hit graph follows scene ordering",await page.evaluate(()=>window.konvaProbe.hit(50,60)),"disk");
 await page.mouse.move(box.x+50,box.y+60);await page.mouse.down();await page.mouse.move(box.x+140,box.y+120,{steps:8});await page.mouse.up();
 check("Konva native drag commits object coordinates",await page.evaluate(()=>window.konvaProbe.state().position),{x:140,y:120});
 check("Konva JSON restores edited geometry",await page.evaluate(()=>window.konvaProbe.roundtrip().disk),{x:140,y:120});
 await page.screenshot({path:path.join(here,"runtime-desktop.png"),fullPage:true});
 check("Konva destroy removes stage canvas",await page.evaluate(()=>window.konvaProbe.destroy()),0);
 await context.close();
 ({context,page}=await fresh("reduce",320));
 await page.click("#translate");
 await page.waitForTimeout(70);
 const positions=await page.evaluate(()=>Object.fromEntries(["configured-x","default-x"].map(id=>[id,new DOMMatrix(getComputedStyle(document.getElementById(id)).transform).m41])));
 check("MotionConfig user honors reduced motion at navigation",positions["configured-x"],160,v=>Math.abs(v-160)<0.5);
 results.observations.push({name:"Motion default compared with explicit user policy under reduced motion",value:positions});
 check("Anime scope selects reduced-motion branch at navigation",await page.locator("#anime").getAttribute("data-reduce"),"true");
 await page.screenshot({path:path.join(here,"runtime-mobile-reduced.png"),fullPage:true});
 await context.close();
 ({context,page}=await fresh());
 await page.click("#translate");await page.waitForTimeout(50);
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.waitForTimeout(80);
 const live=await page.evaluate(()=>({matches:matchMedia("(prefers-reduced-motion: reduce)").matches,configuredX:new DOMMatrix(getComputedStyle(document.getElementById("configured-x")).transform).m41,anime:document.getElementById("anime").dataset.reduce}));
 results.observations.push({name:"live reduced-motion preference during Motion transition",value:live});
 check("Anime scope refreshes on live media change",live.anime,"true");
 const liveHook=await page.locator("#reduced-hook").textContent();
 await page.waitForTimeout(650);
 await page.click("#translate");
 await page.waitForTimeout(70);
 const nextMove=await page.evaluate(()=>({configuredX:new DOMMatrix(getComputedStyle(document.getElementById("configured-x")).transform).m41,hook:document.getElementById("reduced-hook").textContent,matches:matchMedia("(prefers-reduced-motion: reduce)").matches}));
 results.observations.push({name:"Motion current hook and next transition after live preference change",value:{liveHook,nextMove}});
 await context.close();
} catch(error){results.errors.push(error.stack||String(error));}
finally{await browser.close();await fs.writeFile(path.join(here,"result.json"),JSON.stringify(results,null,2));}
console.log(JSON.stringify(results,null,2));
if(results.errors.length||results.checks.some(c=>!c.ok))process.exitCode=1;
