from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,shutil,subprocess
now=datetime.now(timezone.utc).isoformat()
# Copy only actually consulted tooling sources, retaining originals already captured.
tooling=E/'input-tooling';tooling.mkdir(exist_ok=True)
for source,target in [('AGENTS.md','AGENTS.md'),('package.json','package.json'),('scripts/check.py','check.py')]:
 shutil.copy2(root/source,tooling/target)
for name in ['audit-page.mjs','watch-interface.mjs']:
 shutil.copy2(root/'skills/productive-ui/scripts'/name,E/'input-skill/scripts'/name)
old_times=json.loads((E/'input-skill/read-times.json').read_text());shutil.copy2(E/'input-skill/read-times.json',E/'input-skill/read-times-initial.json')
entries=[]
def source_entry(path,first,repeat=None):
 entries.append({'source':'skills/productive-ui/'+path,'copy':'input-skill/'+path,'first_read_tool_started_at':datetime.fromtimestamp(first,timezone.utc).isoformat(),'additional_read_tool_started_at':[datetime.fromtimestamp(x,timezone.utc).isoformat() for x in (repeat or [])]})
source_entry('SKILL.md',1796655071.796,[1796658006.484407])
for name in ['quality-frontier','reference-examples','color','design-systems']:source_entry('references/'+name+'.md',1796655089.846)
for name in ['art-direction','typography']:source_entry('references/'+name+'.md',1796655089.846,[1796655102.626])
for name in ['frontend-engineering','interaction']:source_entry('references/'+name+'.md',1796655102.626)
for name in ['measure','accessibility']:source_entry('references/'+name+'.md',1796655147.696)
for name in ['audit-page','watch-interface']:source_entry('scripts/'+name+'.mjs',1796656000.234)
for name in ['audit-interface','measure-workspace','text-enlargement']:source_entry('scripts/'+name+'.mjs',1796656521.521)
provenance={'initial_design_source_copy_at':old_times['captured_at'],'manifest_updated_at':now,'time_basis':'Tool invocation start timestamps, UTC. The second SKILL read was from the preserved local copy after context compaction. These are read invocation times, not filesystem modification times.','design_skill_only':'productive-ui','entries':entries,'tooling':[{'source':'AGENTS.md','copy':'input-tooling/AGENTS.md','first_read_tool_started_at':datetime.fromtimestamp(1796655043.154688,timezone.utc).isoformat(),'copy_at':now},{'source':'package.json','copy':'input-tooling/package.json','first_read_tool_started_at':datetime.fromtimestamp(1796655071.796,timezone.utc).isoformat(),'copy_at':now},{'source':'scripts/check.py','copy':'input-tooling/check.py','first_read_tool_started_at':datetime.fromtimestamp(1796656521.521,timezone.utc).isoformat(),'copy_at':now}],'operational_guide':'input-operations/webcodex-tasks-SKILL.md; read-time.json records its provenance re-read','external_sources':[{'url':'https://ui.oiloil.org/en/works/vesper/','purpose':'Task-matched reference index; search open initially failed; remote browser opened the live reference.'},{'url':'https://oil-ui-gallery.vercel.app/works/vesper/live/index.html','purpose':'Observed entry, Needs attention filter, Lumina AI invoice detail; final settled entry and active screenshots retained.','first_observed_at':'2026-12-07T14:53:53.441061+00:00'},{'url':'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/field-sizing','purpose':'Official technical source for content-sized native textarea. Installed browser support was checked; no UI design direction was imported.'}]}
(E/'input-skill/read-times.json').write_text(json.dumps(provenance,ensure_ascii=False,indent=2))
# Checks are scoped to this new product, avoiding unrelated studies and reviews.
checks=[]
for name in ['app.js','sw.js']:
 result=subprocess.run(['node','--check',str(P/name)],capture_output=True,text=True);checks.append({'check':'node syntax '+name,'exit_code':result.returncode,'stdout':result.stdout,'stderr':result.stderr});assert result.returncode==0
html=BeautifulSoup((P/'index.html').read_text(),'html.parser');links=[]
for element in html.select('[src],[href]'):
 value=element.get('src',element.get('href',''))
 if value.startswith(('#','data:','http:','https:')):continue
 target=(P/value.split('?')[0]).resolve();links.append({'reference':value,'exists':target.is_file()});assert target.is_file()
checks.append({'check':'product relative resources','links':links})
for name in ['manifest.webmanifest']:
 json.loads((P/name).read_text());checks.append({'check':name+' parses','passed':True})
(E/'final-source-checks.json').write_text(json.dumps({'at':now,'checks':checks,'project_wide_check':'Not invoked: scripts/check.py traverses every docs markdown/html file, outside this task’s permitted study and evidence boundaries.'},indent=2))
# Snapshot only eleven source files; no repository or dependencies are copied.
for source in P.rglob('*'):
 if source.is_file():
  target=E/'final-source'/source.relative_to(P);target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source,target)
print('CHECKS_OK',len(checks),'SOURCE_BYTES',sum(p.stat().st_size for p in P.rglob('*') if p.is_file()))
print('MATCHED_KEYS',json.loads((E/'matched-comparison.json').read_text())['final']['list'].keys())
print('WATCH_SUMMARY',[(k,json.loads((E/'watch-audit.json').read_text()).get(k)) for k in ['executionSuccessful','findings','manual']])
print('FIRST_CAPTURE_AT',old_times['captured_at'])
