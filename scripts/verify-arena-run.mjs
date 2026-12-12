import assert from 'node:assert/strict';
import { readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const id='verify-arena-'+process.pid,work=resolve('.artifacts/arena',id),evaluations=resolve('.artifacts/arena/evaluations');
const call=(args)=>spawnSync(process.execPath,['scripts/arena-run.mjs',...args],{encoding:'utf8',timeout:120000});
const metadata=work+'/run.json';

// A small local control for the blank-page task. All six records come from its public prompt.
function checkinControl(prompt) {
  const people = Array.from(prompt.matchAll(/^\| ([\w ]+) \| (INK-\d+) \|$/gm), ([, name, ticket]) => [name, ticket]);
  assert.equal(people.length, 6);
  return `<!doctype html><html lang="en"><title>Check-in test</title><main><h1>Attendees</h1>
    <output></output><input type="search" aria-label="Search attendees"><button>Export CSV</button><ul></ul></main>
    <script>
      const people = ${JSON.stringify(people)}, field = document.querySelector('input');
      const here = new Set(JSON.parse(localStorage.arrivals || '[]'));
      function render() {
        document.querySelector('output').textContent = here.size + ' of 6 checked in';
        const list = document.querySelector('ul');
        list.replaceChildren();
        for (const [name, ticket] of people) {
          if (!(name + ' ' + ticket).includes(field.value)) continue;
          const item = document.createElement('li'), button = document.createElement('button');
          button.textContent = (here.has(ticket) ? 'Undo check-in for ' : 'Check in ') + name;
          button.onclick = () => {
            if (here.has(ticket)) here.delete(ticket); else here.add(ticket);
            localStorage.arrivals = JSON.stringify([...here]);
            render();
          };
          item.append(ticket, button);
          list.append(item);
        }
      }
      field.oninput = render;
      document.querySelector('button').onclick = () => {
        const rows = people.map(([name, ticket]) => [name, ticket, here.has(ticket) ? 'yes' : 'no'].join(','));
        const link = document.createElement('a');
        link.download = 'attendance.csv';
        link.href = URL.createObjectURL(new Blob([['name,ticket,checked_in', ...rows].join('\\n')]));
        link.click();
      };
      render();
    </script></html>`;
}

async function verifyTask(task) {
  const runId = id + '-' + task;
  const prepared = call(['prepare', '--task', task, '--arm', 'no-skill', '--id', runId, '--cohort', 'local-test']);
  assert.equal(prepared.status, 0, prepared.stderr);
  const dir = resolve('.artifacts/arena', runId), output = resolve(evaluations, runId);
  try {
    const path = dir + '/run.json', run = JSON.parse(await readFile(path, 'utf8'));
    assert.equal(run.task, task);
    assert.equal(run.prompt, 'arena/tasks/' + task + '/TASK.md');
    assert.ok(run.fixtureRevision.startsWith(task + '-v1'));
    const prompt = await readFile(run.candidate + '/TASK.md', 'utf8');
    assert.equal(prompt, await readFile(run.prompt, 'utf8'));
    const html = run.candidate + '/index.html';
    if (task === 'checkin') {
      assert.deepEqual(await readdir(run.candidate), ['TASK.md']);
      await writeFile(html, checkinControl(prompt));
    } else {
      const original = 'docs/arena/candidates/queue-v08-productive-ui-1/index.html';
      assert.deepEqual(await readFile(html), await readFile(original));
      assert.ok(run.fixtureRevision.endsWith(original));
    }
    Object.assign(run, {kind:'fixture-baseline', model:'local test', modelSettings:'no generation', tools:['browser'],
      generationPrompt:prompt, status:'completed', split:'holdout'});
    await writeFile(path, JSON.stringify(run));
    const forbidden = call(['evaluate', '--metadata', path]);
    assert.notEqual(forbidden.status, 0);
    assert.match(forbidden.stderr, /public practice/);
    run.split = 'public-practice';
    await writeFile(path, JSON.stringify(run));
    const result = call(['evaluate', '--metadata', path, '--publish-source']);
    const report = JSON.parse(await readFile(output + '/runs/' + runId + '.json', 'utf8'));
    for (const key of Object.keys(run)) assert.deepEqual(report[key], run[key], key);
    assert.equal(report.evaluatorRevision, task === 'handoff' ? 'handoff-v1.1' : 'checkin-v1');
    assert.equal(report.published, false);
    assert.deepEqual(report.sourceFiles, ['index.html']);
    assert.deepEqual(await readFile(output + '/' + report.source), await readFile(html));
    assert.equal(await readFile(output + '/data.js', 'utf8'), 'window.ARENA_RESULTS = [];\n');
    for (const viewport of ['desktop', 'mobile']) {
      assert.ok((await readFile(output + '/' + report.screenshots[viewport])).length);
      if (task === 'checkin') {
        assert.ok((await readFile(output + '/' + report.activeScreenshots[viewport])).length);
        assert.notEqual(report.activeScreenshots[viewport], report.screenshots[viewport]);
        assert.equal(report.observations[viewport].workspace.records.total, 6);
      }
    }
    const failures = report.checks.filter(check => check.status === 'failed');
    if (task === 'checkin') {
      assert.equal(result.status, 0, JSON.stringify(failures));
      assert.deepEqual(report.summary, {passed:11, failed:0, total:11});
    } else {
      // The unmodified queue still works and has no bulk handoff.
      assert.equal(result.status, 1);
      assert.deepEqual(report.summary, {passed:12, failed:4, total:16}, JSON.stringify(failures));
      assert.ok(failures.every(check => check.detail.includes('Select REL-')), JSON.stringify(failures));
      assert.deepEqual(report.activeScreenshots, {});
    }
  } finally {
    await rm(dir, {recursive:true, force:true});
    await rm(output, {recursive:true, force:true});
  }
}

try{
 let result=call(['prepare','--arm','oil-ui','--id',id,'--cohort','unpublished-cli-test']);
 assert.equal(result.status,0,result.stderr);
 let run=JSON.parse(await readFile(metadata,'utf8'));
 assert.equal(run.arm,'oil-ui');assert.equal(run.split,'public-practice');
 assert.ok((await readFile(work+'/candidate/TASK.md','utf8')).includes('queue'));
 result=call(['evaluate','--metadata',metadata]);
 assert.notEqual(result.status,0);assert.match(result.stderr,/actual run conditions/);
 Object.assign(run,{model:'test fixture; no model called',modelSettings:'test fixture',tools:['local file fixture'],fixtureRevision:'test fixture',skillRevision:'test fixture',status:'dependency-unavailable',serviceMode:'service-assisted',services:[{name:'test-only service',status:'unavailable'}],dependency:{outcome:'Test-only unavailable fixture; no external service invoked.'}});
 await writeFile(metadata,JSON.stringify(run));
 result=call(['record','--metadata',metadata]);assert.equal(result.status,0,result.stderr);
 const record=JSON.parse(await readFile(evaluations+'/'+id+'/runs/'+id+'.json','utf8'));
 assert.equal(record.summary,null);assert.equal(record.published,false);assert.equal(record.status,'dependency-unavailable');
 result=call(['record','--metadata',metadata]);assert.notEqual(result.status,0);assert.match(result.stderr,/Existing attempt/);
 run.id=id+'-eval';run.arm='no-skill';run.kind='fixture-baseline';run.status='completed';run.serviceMode='local';run.services=[];delete run.dependency;
 await writeFile(metadata,JSON.stringify(run));
 result=call(['evaluate','--metadata',metadata]);
 const observed=JSON.parse(await readFile(evaluations+'/'+run.id+'/runs/'+run.id+'.json','utf8'));
 assert.equal(observed.evaluatorRevision,'queue-v1.4.6');assert.equal(observed.summary.total,11);assert.ok(observed.summary.failed>0);assert.equal(result.status,1);assert.equal(observed.published,false);
 console.log('PASS prepare, actual-condition admission, unavailable-attempt recording, preserved attempt ID, and unpublished queue evaluation');
}finally{
 await rm(work,{recursive:true,force:true});
 await rm(evaluations+'/'+id,{recursive:true,force:true});
 await rm(evaluations+'/'+id+'-eval',{recursive:true,force:true});
}
await verifyTask('checkin');
await verifyTask('handoff');
console.log('PASS blank check-in and mature handoff inputs, original queue capabilities, workflow failures, screenshots and source');
