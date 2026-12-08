from pathlib import Path
import json,shutil,html,difflib
base=Path('docs/reviews/v08/cue-shoe-refinement-310');ev=Path('evidence/v08/cue-shoe-refinement-310')
out=base/'gallery-cue';assets=out/'assets';assets.mkdir(parents=True,exist_ok=True)
index=[]
def keep(name):
 p=ev/name;d=assets/name;d.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,d)
 index.append({'source':str(p),'copy':str(d),'bytes':p.stat().st_size})
 return 'assets/'+name
def figure(prefix,label):
 view=prefix+'.viewport.jpg'
 if not (ev/view).exists():view=prefix+'.png'
 if not (ev/view).exists():return '<p>Not captured: '+html.escape(prefix)+'</p>'
 url=keep(view);full=keep(prefix+'.png') if (ev/(prefix+'.png')).exists() else url
 links=[]
 for suffix in ['.json','-font-records.json','-editor-font-records.json','-editor-readback.json']:
  if (ev/(prefix+suffix)).exists():links.append('<a href="'+keep(prefix+suffix)+'">'+html.escape(suffix[1:])+'</a>')
 return '<figure><figcaption>'+html.escape(label)+'</figcaption><a href="'+full+'"><img loading="lazy" src="'+url+'"></a><p class="files"><a href="'+full+'">Full original PNG</a> '+(' · '.join(links))+'</p></figure>'
style='body{font:16px/1.6 system-ui,sans-serif;background:#f3f4ed;color:#20372d;margin:0}main{max-width:1480px;margin:auto;padding:32px}h1{margin:0;font-size:2.2rem}h2{margin:36px 0 16px}p{max-width:90ch}a{color:#315d3d}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:28px}figure{margin:0;padding:12px;background:#fff;border:1px solid #bdc7b5;min-width:0}img{display:block;max-width:100%;height:auto;margin:auto}figcaption{font-weight:700;margin:4px 0 12px}.files{font-size:13px;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%;background:white}th,td{border:1px solid #bdc7b5;padding:10px;text-align:left;overflow-wrap:anywhere}code{overflow-wrap:anywhere}@media(max-width:700px){main{padding:16px}.pair{grid-template-columns:1fr}}'
parts=['<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cue 310 matched evidence gallery</title><style>'+style+'</style><main><h1>Cue 310 · Matched evidence</h1><p>The complete original 303 workspace is used in every matched populated view: two shows, eleven tasks, full instructions, history and the original unfinished draft. The chosen composition presents time and responsibility in a running sheet; each task opens its full instructions in place.</p><p><a href="../cue/REVIEWER-START.md">Neutral reviewer entry</a> · <a href="../cue/IMPLEMENTATION.md">Implementation and observed results</a> · <a href="../gallery-303/index.html">Archived 303 gallery</a></p>']
for w in [1440,390,320]:
 parts.append('<h2>Empty workspace · '+str(w)+'</h2><div class="pair">'+figure('cue-before-empty-final-'+str(w),'Before · 303')+figure('cue-after-empty-fixed-'+str(w),'After · 310')+'</div>')
for w in [1440,390,320]:
 parts.append('<h2>Complete original workspace · '+str(w)+'</h2><div class="pair">'+figure('cue-before-complete-'+str(w)+'-normal','Before · full instructions expanded by default')+figure('cue-final-matched-'+str(w),'After · running sheet, full instructions in each disclosure')+'</div>')
parts.append('<h2>Two rendered compositions</h2><p>Both routes were operated with the same full workspace and original draft editor, then inspected at actual size and thumbnail size. The running sheet keeps one chronological reading path. The grouped board divides time across departments.</p><div class="pair">'+figure('cue-route-sheet-1440','Chosen · running sheet')+figure('cue-route-board-1440','Compared · department board')+'</div>')
for mode in ['font200','root-spacing200']:
 for w in [1440,390,320]:
  before='cue-before-complete-'+str(w)+'-'+mode
  after=('cue-after-r2-' if mode=='font200' else 'cue-after-spacing-final-')+str(w)+'-'+mode
  parts.append('<h2>'+str(w)+' · '+mode+'</h2><p>CSS viewport and DPR 1 are held fixed. Font-only keeps the root at 16 px. Root and spacing mode uses a 32 px root, twice every computed font, line-height 1.5, letter spacing .12em and word spacing .16em. At 320 × 568, the work list is reached by scrolling; initial and reached views are retained.</p><div class="pair">'+figure(before,'Before')+figure(after,'After')+'</div>')
  for prefix in [before,after]:
   if (ev/(prefix+'-reached.png')).exists():parts.append(figure(prefix+'-reached','Actual reached work area · '+prefix))
for mode in ['normal','font200','root-spacing200']:
 for stage in ['editor-first','editor-notes']:
  before='cue-before-complete-320-'+mode+'-'+stage
  after=('cue-after-spacing-final-' if mode=='root-spacing200' else 'cue-after-r2-')+'320-'+mode+'-'+stage
  parts.append('<h2>Original full draft · 320 × 568 · '+mode+' · '+stage+'</h2><div class="pair">'+figure(before,'Before')+figure(after,'After')+'</div>')
parts.append('<h2>Native Chrome zoom · 200%</h2><p>Installed Chrome was spawned as a separate process and connected through its default CDP context. The native menu records 200%; CSS dimensions changed from 1440 × 1000, DPR 1 to 720 × 500, DPR 2, while computed body font remained 16 px.</p><div class="pair">'+figure('cue-before-native-chrome200-chrome-menu','Before native menu')+figure('cue-after-native-chrome200-chrome-menu','After native menu')+'</div>')
parts.append('<h2>Operated workflows</h2>')
for n in ['cue-source-full-completed','cue-completed-touch-undo-final','cue-operated-font200-notes','cue-operated-root-spacing200-notes','cue-final-cold-offline','cue-final-new-complete-work','cue-final-original-draft-opened','cue-final-second-restore-r2','cue-final-handoff-opened']:
 parts.append(figure(n,n))
parts.append('<h2>Actual native downloads</h2><table><tr><th>Step</th><th>Bytes</th><th>Native file and completion event</th></tr>')
for p in sorted(ev.glob('cue-*-download.json')):
 d=json.loads(p.read_text());raw=Path(d['copy']);url=keep(raw.name);event=keep(p.name)
 parts.append('<tr><td>'+html.escape(d['label'])+'</td><td>'+str(d['bytes'])+'</td><td><a href="'+url+'">'+html.escape(d.get('suggestedFilename',raw.name))+'</a> · <a href="'+event+'">completed.filePath record</a></td></tr>')
parts.append('</table><h2>Complete comparisons and first failures</h2><ul>')
reports=['cue-final-handoff-readback','cue-freeze-cleanup','cue-final-results','cue-empty-entry-fixed-result','cue-final-whole-cold-proof','cue-final-first-restore-comparison','cue-final-second-restore-comparison','cue-original-preserved-final-r2','cue-final-cleanup-before-shoe','cue-original-native-comparison','cue-noop-state','cue-complete-keyboard-focus','cue-operated-font200-saved','cue-operated-root-spacing200-saved','cue-rendered-audit-390','cue-rendered-audit-390-fixed','cue-cold-loaded-comparison','cue-whole-cold-offline-proof','cue-first-blank-proof','cue-first-restore-comparison','cue-second-blank-proof','cue-second-restore-comparison','cue-original-preserved-final','cue-cleanup-before-shoe','cue-before-complete-matrix','cue-after-r2-matrix','cue-after-spacing-final-matrix','cue-matrix-first-failure-state']
for name in reports:
 if (ev/(name+'.json')).exists():parts.append('<li><a href="'+keep(name+'.json')+'">'+html.escape(name)+'</a></li>')
shutil.copy2(ev/'events.jsonl',ev/'cue-events-sealed.jsonl');parts.append('<li><a href="'+keep('cue-events-sealed.jsonl')+'">Complete Cue controller events, including first failures</a></li></ul><p>Early captures retain the first completed-text contrast finding (4.09:1). The final matched normal views include the corrected state color. Enlarged layout measurements are unchanged by that color correction. The first offscreen measurement, mobile empty-entry visibility failure and initial harness failures remain in the event record. The mobile empty entry was repaired, operated through a complete new show and task, then the final source repeated whole-browser/server cold reopening and two genuinely empty restores.</p><p><a href="source-index.json">Complete evidence source index</a></p></main></html>')
(out/'index.html').write_text(''.join(parts));(out/'source-index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2))
source=base/'cue/source';before=base/'cue/before-source'
patch=[]
for p in sorted(source.iterdir()):
 if p.is_file():
  patch.extend(difflib.unified_diff((before/p.name).read_text().splitlines(True),p.read_text().splitlines(True),fromfile='before-source/'+p.name,tofile='source/'+p.name))
(base/'cue/source.patch').write_text(''.join(patch))
for p in source.iterdir():
 if p.is_file():p.chmod(0o444)
for p in (base/'cue/reviewer-inputs').iterdir():
 if p.is_file():p.chmod(0o444)
freeze={'product':'Cue','basis':'docs/reviews/v08/cue-refinement-303/source','source':str(source),'files':[{'file':p.name,'bytes':p.stat().st_size,'mode':oct(p.stat().st_mode&0o777)} for p in sorted(source.iterdir()) if p.is_file()],'nativeInput':'reviewer-inputs/original-input.json','newWorkInput':'reviewer-inputs/new-work-inputs.json','evidence':str(ev),'gallery':str(out/'index.html'),'scoring':'Reserved for a separate fresh-context reviewer.'}
(base/'cue/SOURCE_MAP.json').write_text(json.dumps(freeze,ensure_ascii=False,indent=2))
print('Cue gallery',len(index),'retained entries',sum(x['bytes'] for x in index),'bytes; complete source frozen')
