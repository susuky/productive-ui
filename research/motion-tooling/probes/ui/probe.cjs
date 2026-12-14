const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const root = process.cwd();
const sources = path.join(root, 'sources');
const output = { observedAt: new Date().toISOString(), environment: {node: process.version}, cases: [] };
function record(library, name, classification, values) {
  output.cases.push({library, name, classification, ...values});
}
function near(actual, expected, tolerance = 1e-8) { assert.ok(Math.abs(actual-expected) <= tolerance, actual + ' != ' + expected); }
function isolatedClock() {
  let current = 100000;
  const scheduled = [];
  class ClockDate extends Date {
    constructor(...args) { super(...(args.length ? args : [current])); }
    static now() { return current; }
  }
  const context = { console, Date: ClockDate, Promise, performance: {now: () => current}, setTimeout: callback => { scheduled.push(callback); return scheduled.length; }, clearTimeout: () => {}, setInterval: callback => { scheduled.push(callback); return scheduled.length; }, clearInterval: () => {} };
  context.global = context;
  context.self = context;
  return {context: vm.createContext(context), setTime: t => {current=t;}, scheduled};
}
function loadShifty() {
  const harness = isolatedClock();
  harness.context.module = {exports:{}};
  harness.context.exports = harness.context.module.exports;
  vm.runInContext(fs.readFileSync(path.join(sources,'shifty.node.cjs'),'utf8'), harness.context, {filename:'shifty.node.cjs'});
  return {...harness, api:harness.context.module.exports};
}
async function main() {
  // Ola: source is evaluated unmodified except for replacing its export declaration.
  {
    const harness = isolatedClock();
    vm.runInContext(fs.readFileSync(path.join(sources,'ola.mjs'),'utf8').replace('export default Ola;', 'globalThis.Ola = Ola;'), harness.context, {filename:'ola.mjs'});
    const Ola = harness.context.Ola;
    const input={x:0};
    const value=Ola(input,300);
    assert.equal(value,input);
    value.set({x:100});
    near(value.x,0);
    harness.setTime(100150);
    const midpoint=value.x;
    near(midpoint,50);
    harness.setTime(100301);
    assert.equal(value.x,100);
    record('Ola 1.2.2','numeric interpolation','capability',{midpoint,endpoint:value.x,inputMutated:value===input});
    harness.setTime(200000);
    const retarget=Ola({x:0},300);
    retarget.set({x:100});
    harness.setTime(200150);
    const p1=retarget.x;
    const v1=-retarget._x.getSpeed(new harness.context.Date());
    retarget.set({x:0});
    const p2=retarget.x;
    const v2=-retarget._x.getSpeed(new harness.context.Date());
    near(p1,p2);near(v1,v2);
    record('Ola 1.2.2','retarget preserves position and velocity','capability',{beforePosition:p1,afterPosition:p2,beforeVelocity:v1,afterVelocity:v2});
    harness.setTime(300000);
    const reduced=Ola({x:0},300);
    reduced.set({x:100},0);
    assert.equal(reduced.x,0);
    assert.equal(reduced._x.time,0.3);
    record('Ola 1.2.2','zero duration passed to set retains previous duration','integration_contract',{requestedTarget:100,observed:reduced.x,durationSeconds:reduced._x.time,consequence:'Use the target directly for reduced motion; set(values,0) is not a snap API.'});
    let reuseError;
    try { Ola(input); } catch(error) { reuseError=error.message; }
    assert.match(reuseError,/Cannot redefine property/);
    record('Ola 1.2.2','rewrapping the same input object','integration_contract',{error:reuseError,consequence:'Construct from a fresh numeric object, outside repeated render paths.'});
  }
  // Shifty's official gh-pages Node bundle, version 3.0.9.
  {
    const {api:s,scheduled}=loadShifty();
    assert.equal(s.VERSION,'3.0.9');
    const t=new s.Tweenable();
    t.tween({from:{x:0},to:{x:100},duration:300,easing:'linear'});
    t.seek(150);
    near(t.state.x,50);
    record('Shifty '+s.VERSION,'numeric tween and seek','capability',{midpoint:t.state.x});
    let stopResolved=false;
    const settled=t.then(()=>{stopResolved=true;});
    t.stop();
    await settled;
    assert.equal(stopResolved,true);
    const before=scheduled.length;
    scheduled.shift()();
    const after=scheduled.length;
    assert.ok(after>0);
    record('Shifty '+s.VERSION,'stop resolves completion and heartbeat keeps scheduling','integration_contract',{completionResolved:stopResolved,queuedCallbacksBefore:before,queuedCallbacksAfterDrainingOne:after,consequence:'Stop is a successful completion path. Owners of a shared engine decide when to turn its scheduler off.'});
    t.dispose();
    s.shouldScheduleUpdate(false);
  }
  {
    const {api:s}=loadShifty();
    const t=new s.Tweenable();
    t.tween({from:{x:0},to:{x:100},duration:300});
    let cancelled=false;
    const caught=t.catch(()=>{cancelled=true;});
    t.cancel();
    await caught;
    assert.equal(cancelled,true);
    t.dispose();
    s.shouldScheduleUpdate(false);
    record('Shifty '+s.VERSION,'cancel then dispose','correct_cleanup',{cancellationObserved:cancelled});
  }
  {
    const {api:s}=loadShifty();
    const t=new s.Tweenable();
    t.tween({from:{x:0},to:{x:100},duration:300});
    t.dispose();
    let error;
    try {s.processTweens();} catch(e) {error=e.message;}
    assert.ok(error);
    s.shouldScheduleUpdate(false);
    record('Shifty '+s.VERSION,'dispose without stopping an active tween','api_misuse',{error,consequence:'dispose deletes fields; stop/cancel first. This case is not reported as a library defect.'});
  }
  // CreateJS TweenJS's checked-in distribution: metadata inside bundle says 1.0.0.
  {
    const harness=isolatedClock();
    harness.context.window=harness.context;
    vm.runInContext(fs.readFileSync(path.join(sources,'tweenjs.js'),'utf8'),harness.context,{filename:'tweenjs.js'});
    const c=harness.context.createjs;
    const target={x:0};
    const first=c.Tween.get(target,{paused:true}).to({x:100},300);
    first.setPosition(150);
    near(target.x,50);
    const midpoint=target.x;
    first.setPosition(300);
    near(target.x,100);
    const active=c.Tween.get(target).to({x:200},300);
    assert.ok(c.Tween.hasActiveTweens(target));
    const replacement=c.Tween.get(target,{override:true}).to({x:0},300);
    replacement.setPosition(0);
    c.Tween.tick(150,false);
    const replacementMidpoint=target.x;
    near(replacementMidpoint,50);
    c.Tween.removeTweens(target);
    assert.equal(!!c.Tween.hasActiveTweens(target),false);
    record('CreateJS TweenJS','seek, override and target cleanup','capability',{packageVersion:'1.0.2',bundleReportedVersion:c.TweenJS.version,bundleBuildDate:c.TweenJS.buildDate,midpoint,replacementMidpoint,activeAfterRemove:!!c.Tween.hasActiveTweens(target)});
    c.Ticker.reset();
  }
  fs.writeFileSync(path.join(root,'numeric-results.json'), JSON.stringify(output,null,2)+'\n');
  console.log(JSON.stringify(output,null,2));
}
main().catch(error => {
  output.failure={name:error.name,message:error.message,stack:error.stack};
  fs.writeFileSync(path.join(root,'numeric-failure.json'),JSON.stringify(output,null,2)+'\n');
  console.error(JSON.stringify(output,null,2));
  process.exitCode=1;
});
