const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const root = process.cwd();
const sources = path.join(root, 'sources');
const requireProject = process.env.PUI_ROOT ? createRequire(path.join(process.env.PUI_ROOT, 'package.json')) : require;
const output = { observedAt: new Date().toISOString(), environment: {node: process.version}, cases: [] };
function record(library, name, classification, values) {output.cases.push({library,name,classification,...values});}
async function main() {
  // Real Chromium: full lottie-web distribution, an original small shape fixture, no network.
  {
    const {chromium}=requireProject('playwright');
    const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || '/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
    try {
    output.environment.browser=await browser.version();
    const page=await browser.newPage({viewport:{width:500,height:400},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.setContent('<!doctype html><meta charset="utf-8"><div id="root" style="width:100px;height:100px"></div>');
    await page.addScriptTag({path:path.join(sources,'lottie.min.js')});
    const fixture={
      v:'5.13.0',fr:30,ip:0,op:60,w:100,h:100,nm:'Original square probe',ddd:0,assets:[],layers:[{
        ddd:0,ind:1,ty:4,nm:'square',sr:1,
        ks:{o:{a:0,k:100},r:{a:0,k:0},p:{a:1,k:[{t:0,s:[20,50,0],e:[80,50,0],o:{x:0.33,y:0},i:{x:0.67,y:1}},{t:60,s:[80,50,0]}]},a:{a:0,k:[0,0,0]},s:{a:0,k:[100,100,100]}},
        ao:0,shapes:[{ty:'rc',d:1,s:{a:0,k:[20,20]},p:{a:0,k:[0,0]},r:{a:0,k:3},nm:'Rectangle'},{ty:'fl',c:{a:0,k:[0.2,0.4,0.8,1]},o:{a:0,k:100},r:1,nm:'Fill'},{ty:'tr',p:{a:0,k:[0,0]},a:{a:0,k:[0,0]},s:{a:0,k:[100,100]},r:{a:0,k:0},o:{a:0,k:100},sk:{a:0,k:0},sa:{a:0,k:0}}],
        ip:0,op:60,st:0,bm:0
      }]
    };
    await page.evaluate(data=>{
      window.probeFixture=data;
      window.probeAnimation=lottie.loadAnimation({container:document.querySelector('#root'),renderer:'svg',autoplay:true,loop:true,animationData:structuredClone(data)});
    },fixture);
    await page.waitForFunction(()=>window.probeAnimation.isLoaded&&window.probeAnimation.currentFrame>1,{},{timeout:5000});
    const first=await page.evaluate(()=>({
      version:lottie.version,
      reduceMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,
      isPaused:probeAnimation.isPaused,
      currentFrame:probeAnimation.currentFrame,
      svgCount:document.querySelectorAll('#root svg').length,
      pathCount:document.querySelectorAll('#root path').length,
      registryCount:lottie.getRegisteredAnimations().length
    }));
    assert.equal(first.version,'5.13.0');
    assert.equal(first.reduceMotion,true);
    assert.equal(first.isPaused,false);
    assert.ok(first.currentFrame>1);
    assert.ok(first.pathCount>0);
    record('Lottie-web '+first.version,'rendered SVG and autoplay under reduced motion','integration_contract',{...first,consequence:'Player must receive an explicit static-frame/reduced-motion policy from its host.'});
    const stop=await page.evaluate(()=>{
      probeAnimation.goToAndStop(30,true);
      return {currentFrame:probeAnimation.currentFrame,isPaused:probeAnimation.isPaused};
    });
    assert.equal(stop.currentFrame,30);assert.equal(stop.isPaused,true);
    record('Lottie-web '+first.version,'explicit static frame','capability',stop);
    const destroy=await page.evaluate(()=>{
      probeAnimation.destroy();
      return {domChildren:document.querySelector('#root').children.length,registryCount:lottie.getRegisteredAnimations().length};
    });
    assert.equal(destroy.domChildren,0);assert.equal(destroy.registryCount,0);
    record('Lottie-web '+first.version,'destroy removes DOM and registration','correct_cleanup',destroy);
    const cycles=await page.evaluate(async()=>{
      for(let i=0;i<20;i++){
        const a=lottie.loadAnimation({container:document.querySelector('#root'),renderer:'svg',autoplay:false,loop:false,animationData:structuredClone(probeFixture)});
        if(!a.isLoaded)await new Promise(resolve=>a.addEventListener('DOMLoaded',resolve));
        a.goToAndStop(20,true);
        a.destroy();
      }
      return {cycles:20,domChildren:document.querySelector('#root').children.length,registryCount:lottie.getRegisteredAnimations().length};
    });
    assert.equal(cycles.domChildren,0);assert.equal(cycles.registryCount,0);
    assert.deepEqual(errors,[]);
    record('Lottie-web '+first.version,'20 mount/seek/destroy cycles','correct_cleanup',{...cycles,pageErrors:errors});
    } finally {
      await browser.close();
    }
  }
  fs.writeFileSync(path.join(root,'lottie-results.json'), JSON.stringify(output,null,2)+'\n');
  console.log(JSON.stringify(output,null,2));
}
main().catch(error => {output.failure={message:error.message,stack:error.stack};fs.writeFileSync(path.join(root,'lottie-failure.json'),JSON.stringify(output,null,2)+'\n');console.error(JSON.stringify(output,null,2));process.exitCode=1;});
